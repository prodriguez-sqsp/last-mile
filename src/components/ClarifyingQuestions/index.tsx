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
        // Vertically centered inside the gap. The chat pill is portaled
        // OUTSIDE this component and sits at the seam (bottom of the
        // gap); the bottom padding (96px) keeps the last answer row a
        // clean distance above the pill while the top padding (32px)
        // gives the counter chip its absolute anchor + breathing room.
        // Centering means the perceived content axis stays put even as
        // the question count varies — there's no flex-end "snap to
        // pill" jump when an extra row mounts.
        justifyContent: 'center',
        padding: '32px 0 96px 0',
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

        {/* Freeform input is ALWAYS rendered, regardless of the
            Haiku evaluator's `allowCustom` hint. The user wants the
            escape hatch available on every question — picking from
            the options is fast, but typing your own answer should
            never be gated off behind a model judgment call. */}
        {(
          <div
            className="clarify-custom-row"
            style={{
              display: 'flex',
              alignItems: 'center',
              borderRadius: 9999,
              minHeight: 57,
              ...stagger(340 + question.options.length * 60),
            }}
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
              className="clarify-custom-arrow"
              data-active={customText.trim() ? 'true' : undefined}
              onClick={submitCustom}
              disabled={!customText.trim()}
              aria-label="Submit answer"
              style={{
                // 24×24 hit area always present. Opacity is controlled
                // entirely by the CSS rules below — invisible at rest,
                // disabled-gray on row hover, dark when there's text
                // (active), darker on button hover.
                width: 24,
                height: 24,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                border: 'none',
                background: 'transparent',
                cursor: customText.trim() ? 'pointer' : 'default',
                padding: 0,
                fontSize: 14,
                color: '#0E0E0E',
                lineHeight: 1,
              }}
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

        /* Custom-input row — pill-shaped hover w/ symmetric +4px
           inward indent (mirrors AnswerRow). Padding is owned by
           the rule (not inline) so the :hover selector can change
           it without specificity wars with inline styles. */
        .clarify-custom-row {
          padding-left: 21px;
          padding-right: 21px;
          background: transparent;
          transition: background 160ms ease, padding 160ms ease;
        }
        .clarify-custom-row:hover {
          background: rgba(0,0,0,0.04);
          padding-left: 25px;
          padding-right: 25px;
        }

        /* → arrow has four states driven by row-hover + data-active.
           - rest, empty:   invisible
           - hover, empty:  faint gray (disabled hint)
           - rest, active:  dark (user has typed)
           - hover, active: darker still */
        .clarify-custom-arrow {
          opacity: 0;
          transition: opacity 200ms ease;
        }
        .clarify-custom-row:hover .clarify-custom-arrow {
          opacity: 0.25;
        }
        .clarify-custom-arrow[data-active="true"] {
          opacity: 0.55;
        }
        .clarify-custom-row:hover .clarify-custom-arrow[data-active="true"] {
          opacity: 0.85;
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
        // Symmetric +4px inward shift on both ends: text moves right,
        // arrow moves left. Reads as the row "tightening" on hover.
        e.currentTarget.style.paddingLeft = '25px'
        e.currentTarget.style.paddingRight = '25px'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.background = 'transparent'
        e.currentTarget.style.paddingLeft = '21px'
        e.currentTarget.style.paddingRight = '21px'
      }}
    >
      <span>{label}</span>
      <span style={{ fontSize: 14, opacity: 0.35, flexShrink: 0, marginLeft: 12 }}>→</span>
    </button>
  )
}

