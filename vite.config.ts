import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: 'localhost',
    // Permit srcDoc iframes (which have null/opaque origin) to load
    // /public assets without CORS rejection. The LLM-generated section
    // HTML emits <img crossorigin="..."> tags; without this header the
    // browser blocks every image load in the iframe.
    headers: {
      'Access-Control-Allow-Origin': '*',
    },
  },
  optimizeDeps: {
    exclude: ['site-builder-foundation'],
  },
})
