import React from 'react'
import ReactDOM from 'react-dom/client'
import 'site-builder-foundation/styles'
import './styles/monaco-overrides.css'
import App from './App'
import PasswordGate from './components/PasswordGate'
import GenerateSectionDividerTestPage from './components/GenerateSectionDivider/__test__'

// `?test=generate` mounts the GenerateSectionDivider standalone test
// page instead of the main App. Used during Phase A to validate the
// state machine in isolation. Bypasses PasswordGate too — internal dev.
const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null
const testTarget = params?.get('test') ?? null

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {testTarget === 'generate' ? (
      <GenerateSectionDividerTestPage />
    ) : (
      <PasswordGate>
        <App />
      </PasswordGate>
    )}
  </React.StrictMode>,
)
