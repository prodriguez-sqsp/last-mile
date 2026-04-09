import React from 'react'
import ReactDOM from 'react-dom/client'
import 'site-builder-foundation/styles'
import './styles/monaco-overrides.css'
import App from './App'
import PasswordGate from './components/PasswordGate'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <PasswordGate>
      <App />
    </PasswordGate>
  </React.StrictMode>,
)
