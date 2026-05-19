import { useState, useRef, useEffect } from 'react'
import type { ClarifyingQuestion, ClarifyingAnswer } from '../../hooks/usePromptEvaluation'

// Editor product chrome — Clarkson is the prototype's UI font on every branch,
// independent of which site's content is being generated inside the iframe.
const CLARKSON = 'Clarkson, "Helvetica Neue", Helvetica, Arial, sans-serif'

interface ClarifyingQuestionsProps {
  questions: ClarifyingQuestion[]
  onComplete: (answers: ClarifyingAnswer[]) => void
  onCancel: () => void
}

/**
 * Step-through clarifying questions UI. Designed to sit inside the
 * GenerateSectionDivider's 350px split gap — once answers complete, the
 * parent swaps this component out for the IdeaCarousel (replace-in-place,
 * not stacked).
 *
 * The flow:
 *   - "1 OF N" counter at the top (small uppercase Clarkson, mid-gray).
 *   - One question on screen at a time, 560px max-width, centered.
 *   - Options render as pill-shaped hover rows; click to advance.
 *   - If `allowCustom`, an inline text input below the options accepts free-form
 *     answers (Enter or chevron-click to submit).
 *   - 200ms forward-slide between steps. No back/skip — picking an
 *     option (or typing custom) is the only path forward; Esc cancels.
 *   - Per-element stagger entrance on first appearance.
 */
export default function ClarifyingQuestions({
  questions,
  onComplete,
  onCancel,
}: ClarifyingQuestionsProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [answers, setAnswers] = useState<ClarifyingAnswer[]>([])
  const [customText, setCustomText] = useState('')
  const [isAnimating, setIsAnimating] = useState(false)
  const customInputRef = useRef<HTMLInputElement>(null)

  const total = questions.length
  const question = questions[currentStep]

  useEffect(() => {
    setCustomText('')
  }, [currentStep])

  // Esc dismisses the whole sequence. The parent reopens the prompt pill so
  // the user can revise their prompt instead of forcing them through Qs.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onCancel()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onCancel])

  const advance = (answer: ClarifyingAnswer) => {
    if (isAnimating) return
    const next = [...answers]
    next[currentStep] = answer
    setAnswers(next)

    if (currentStep + 1 >= total) {
      onComplete(next)
    } else {
      setIsAnimating(true)
      setTimeout(() => {
        setCurrentStep(prev => prev + 1)
        setIsAnimating(false)
      }, 200)
    }
  }

  const selectOption = (option: string) => {
    if (!question) return
    advance({ question: question.question, answer: option, skipped: false })
  }

  const submitCustom = () => {
    if (!customText.trim() || !question) return
    advance({ question: question.question, answer: customText.trim(), skipped: false })
  }

  if (!question) return null

  // Step-transition: outgoing content slides left + fades; new step slides
  // in from the right. Direction is always forward — there's no back arrow.
  const slideStyle: React.CSSProperties = {
    opacity: isAnimating ? 0 : 1,
    transform: isAnimating ? 'translateX(-24px)' : 'translateX(0)',
    transition: 'opacity 200ms ease, transform 200ms cubic-bezier(0.22, 1, 0.36, 1)',
  }

  // The very first question staggers in element-by-element so it reads as
  // "we just learned what you need from us" — question text, then options
  // one by one, then footer. Subsequent step transitions use the slide
  // animation only (no re-stagger; that'd feel busy).
  const isFirstAppearance = currentStep === 0
  const stagger = (delay: number): React.CSSProperties =>
    isFirstAppearance
      ? { animation: `clarifyElementIn 280ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms both` }
      : {}

  return (
    <div
      data-clarifying
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        // Bottom-anchored: content sits a fixed distance above the
        // chat pill regardless of content height. Pill is 54px tall
        // and anchored to the gap's bottom edge, so padding-bottom
        // of (pill height + desired margin above pill) locks the
        // distance between the last answer row and the pill's top
        // edge. 54 + 8 = 62 → ~8px of clean air between them.
        justifyContent: 'flex-end',
        padding: '24px 0 62px 0',
        boxSizing: 'border-box',
      }}
    >
      {/*
        Width-matched to the chat pill below (560px). Internal content
        inset to 21px so question text left-aligns with the `+` glyph
        inside the pill, and the row → arrows right-align with the
        submit glyph at right:21. Divider lines span the full 560px
        (chat-window overall size) per the design direction.
      */}
      <div style={{ position: 'relative', width: '100%', maxWidth: 560, ...slideStyle }}>
        {/*
          Counter is `position: absolute` so it sits at a precise Y
          near the top of the lockup WITHOUT contributing height to
          the flex-centered column below. Adjust `top` to move just
          the counter; question/options stay anchored.
        */}
        <div style={{
          position: 'absolute',
          top: -28,
          left: 0,
          fontFamily: CLARKSON,
          fontSize: 10,
          fontWeight: 400,
          letterSpacing: '0.12em',
          color: '#999',
          textTransform: 'uppercase',
          userSelect: 'none',
          paddingLeft: 21,
          ...stagger(200),
        }}>
          {currentStep + 1} of {total}
        </div>

        <p style={{
          fontFamily: CLARKSON,
          fontSize: 15,
          fontWeight: 500,
          color: '#0E0E0E',
          lineHeight: '22px',
          margin: '0 0 16px 0',
          paddingLeft: 21,
          ...stagger(280),
        }}>
          {question.question}
        </p>

        {question.options.map((option, i) => (
          <AnswerRow
            key={i}
            label={option}
            enterStyle={stagger(340 + i * 60)}
            onClick={() => selectOption(option)}
          />
        ))}

        {question.allowCustom && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              borderRadius: 9999,
              padding: '0 21px',
              minHeight: 57,
              marginBottom: 6,
              transition: 'background 160ms ease',
              ...stagger(340 + question.options.length * 60),
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(0,0,0,0.04)' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent' }}
          >
            <input
              ref={customInputRef}
              type="text"
              value={customText}
              onChange={e => setCustomText(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') submitCustom() }}
              placeholder="Type something else…"
              style={{
                flex: 1,
                border: 'none',
                outline: 'none',
                background: 'transparent',
                fontFamily: CLARKSON,
                fontSize: 13,
                fontWeight: 400,
                color: '#0E0E0E',
                minWidth: 0,
              }}
            />
            <button
              onClick={submitCustom}
              disabled={!customText.trim()}
              aria-label="Submit answer"
              style={{
                // 24×24 hit area preserved, but the glyph itself is
                // right-aligned within the button so its right edge
                // lands at x=539 — same as the AnswerRow → arrows
                // above. Default `text-align: center` would shift it
                // ~6px left of the others and break vertical alignment.
                width: 24,
                height: 24,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                border: 'none',
                background: 'transparent',
                cursor: customText.trim() ? 'pointer' : 'default',
                padding: 0,
                opacity: customText.trim() ? 0.55 : 0.35,
                transition: 'opacity 200ms ease',
                fontSize: 14,
                color: '#0E0E0E',
                lineHeight: 1,
              }}
              onMouseEnter={e => { if (customText.trim()) e.currentTarget.style.opacity = '0.85' }}
              onMouseLeave={e => { if (customText.trim()) e.currentTarget.style.opacity = '0.55' }}
            >
              →
            </button>
          </div>
        )}
      </div>

      <style>{`
        @keyframes clarifyElementIn {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  )
}

function AnswerRow({
  label,
  enterStyle,
  onClick,
}: {
  label: string
  enterStyle?: React.CSSProperties
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        // `border: none` alone isn't enough on some UA stylesheets —
        // a faint inner border / focus ring can still draw, and with
        // border-radius: 9999 it traces the pill shape (the curved
        // "divider lines" the user reported). Layer the suppressors:
        // appearance to kill native button chrome, outline + boxShadow
        // to kill any focus or default ring.
        appearance: 'none',
        WebkitAppearance: 'none',
        border: 'none',
        outline: 'none',
        boxShadow: 'none',
        // Pill shape — fills in on hover with the chat-window's
        // hover tint, no resting divider. Border-radius is always
        // set so the bg fade reveals the rounded caps cleanly.
        borderRadius: 9999,
        background: 'transparent',
        // 21px horizontal insets match the chat pill below: text
        // left-aligns with the `+` glyph (pill left:6 + button-pad 15
        // = 21), arrow right-aligns with the submit glyph. Hover
        // shifts text +4px for tactility — base 21, hover 25.
        padding: '0 21px',
        // Explicit minHeight so the option rows match the custom-input
        // row's natural height (driven by the input element's UA
        // default rendering). Without this, options would render
        // ~50px while the custom row renders ~57px — visible mismatch.
        minHeight: 57,
        // Vertical rhythm between adjacent pill-shaped rows. Replaces
        // the divider line — needs enough breathing room that the
        // rows read as discrete items, but tight enough that they
        // still feel like one cluster pointing at the chat pill below.
        marginBottom: 6,
        cursor: 'pointer',
        transition: 'background 160ms ease, padding 160ms ease',
        fontFamily: CLARKSON,
        fontSize: 13,
        fontWeight: 400,
        color: '#0E0E0E',
        textAlign: 'left',
        lineHeight: '18px',
        ...enterStyle,
      }}
      onMouseEnter={e => {
        e.currentTarget.style.background = 'rgba(0,0,0,0.04)'
        e.currentTarget.style.paddingLeft = '25px'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.background = 'transparent'
        e.currentTarget.style.paddingLeft = '21px'
      }}
    >
      <span>{label}</span>
      <span style={{ fontSize: 14, opacity: 0.35, flexShrink: 0, marginLeft: 12 }}>→</span>
    </button>
  )
}

