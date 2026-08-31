import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/AFTERFORM/',
  plugins: [react()],
  server: { port: 5180, host: true },
  build: { target: 'es2020' },
})
