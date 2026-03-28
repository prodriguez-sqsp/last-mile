import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  server: {
    host: 'localhost',
  },
  optimizeDeps: {
    exclude: ['site-builder-foundation'],
  },
  resolve: {
    alias: {
      'node:fs': path.resolve(__dirname, 'src/stubs/node-fs.js'),
      'node:path': path.resolve(__dirname, 'src/stubs/node-path.js'),
    },
  },
})
