import { useEffect, useRef, useState, type ReactNode } from 'react'

const STORAGE_KEY = 'lm-unlocked'
const PASSWORD = 'bunny'

interface Props {
  children: ReactNode
}

export default function PasswordGate({ children }: Props) {
  const [unlocked, setUnlocked] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === '1'
    } catch {
      return false
    }
  })
  const [pw, setPw] = useState('')
  const [shake, setShake] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!unlocked) {
      // Slight delay so the input is focused after the overlay paints
      const t = setTimeout(() => inputRef.current?.focus(), 60)
      return () => clearTimeout(t)
    }
  }, [unlocked])

  const tryUnlock = () => {
    if (pw === PASSWORD) {
      try { localStorage.setItem(STORAGE_KEY, '1') } catch { /* ignore */ }
      setUnlocked(true)
      setPw('')
    } else {
      setShake(true)
      setTimeout(() => setShake(false), 420)
      setPw('')
    }
  }

  return (
    <>
      {children}
      {!unlocked && (
        <div
          aria-modal="true"
          role="dialog"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(8, 8, 8, 0.78)',
            backdropFilter: 'blur(22px)',
            WebkitBackdropFilter: 'blur(22px)',
            zIndex: 2147483647,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 24px',
          }}
        >
          <style>{`
            @keyframes lmGateShake {
              0%, 100% { transform: translateX(0); }
              20%      { transform: translateX(-10px); }
              40%      { transform: translateX(10px); }
              60%      { transform: translateX(-6px); }
              80%      { transform: translateX(6px); }
            }
            .lm-gate-input::placeholder {
              color: rgba(255, 255, 255, 0.32);
              font-weight: 400;
            }
          `}</style>
          <input
            ref={inputRef}
            type="password"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') tryUnlock() }}
            placeholder="password"
            autoComplete="off"
            spellCheck={false}
            className="lm-gate-input"
            style={{
              width: 'min(520px, 84vw)',
              fontSize: 32,
              fontWeight: 400,
              fontFamily: 'Clarkson, "Helvetica Neue", Helvetica, Arial, sans-serif',
              padding: '14px 4px',
              border: 'none',
              borderBottom: '1px solid rgba(255, 255, 255, 0.55)',
              background: 'transparent',
              color: '#fff',
              outline: 'none',
              textAlign: 'center',
              caretColor: '#fff',
              letterSpacing: '0.04em',
              animation: shake ? 'lmGateShake 0.42s cubic-bezier(0.36, 0.07, 0.19, 0.97)' : 'none',
            }}
          />
        </div>
      )}
    </>
  )
}
