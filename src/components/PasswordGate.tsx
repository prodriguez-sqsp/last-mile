import React, { useState, useEffect, useRef } from 'react'

const PASSWORD = 'bunny'
const STORAGE_KEY = 'ccp:unlocked'

interface PasswordGateProps {
  children: React.ReactNode
}

export default function PasswordGate({ children }: PasswordGateProps) {
  const [unlocked, setUnlocked] = useState(() => {
    try {
      return sessionStorage.getItem(STORAGE_KEY) === '1'
    } catch {
      return false
    }
  })
  const [value, setValue] = useState('')
  const [shake, setShake] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!unlocked) inputRef.current?.focus()
  }, [unlocked])

  if (unlocked) return <>{children}</>

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (value === PASSWORD) {
      try { sessionStorage.setItem(STORAGE_KEY, '1') } catch {}
      setUnlocked(true)
      return
    }
    setShake(true)
    setValue('')
    setTimeout(() => setShake(false), 420)
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#0E0E0E',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif',
        zIndex: 2147483647,
      }}
    >
      <form
        onSubmit={submit}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 20,
          transform: shake ? 'translateX(0)' : undefined,
          animation: shake ? 'pw-shake 420ms cubic-bezier(.36,.07,.19,.97)' : undefined,
        }}
      >
        <div
          style={{
            color: '#E8E8E8',
            fontSize: 13,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            fontWeight: 500,
          }}
        >
          Enter password
        </div>
        <input
          ref={inputRef}
          type="password"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          autoFocus
          spellCheck={false}
          autoComplete="off"
          style={{
            width: 260,
            background: 'transparent',
            border: 'none',
            borderBottom: '1px solid #3A3A3A',
            color: '#F5F5F5',
            fontSize: 16,
            padding: '10px 4px',
            outline: 'none',
            textAlign: 'center',
            letterSpacing: '0.3em',
            caretColor: '#F5F5F5',
          }}
          onFocus={(e) => {
            e.currentTarget.style.borderBottomColor = '#F5F5F5'
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderBottomColor = '#3A3A3A'
          }}
        />
      </form>
      <style>{`
        @keyframes pw-shake {
          10%, 90% { transform: translateX(-2px); }
          20%, 80% { transform: translateX(4px); }
          30%, 50%, 70% { transform: translateX(-8px); }
          40%, 60% { transform: translateX(8px); }
        }
      `}</style>
    </div>
  )
}
