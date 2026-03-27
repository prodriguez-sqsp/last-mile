import React from 'react'
import ReactDOM from 'react-dom/client'
import 'site-builder-foundation/styles'
import './styles/monaco-overrides.css'
import App from './App'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
