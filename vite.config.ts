/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Relative paths, so the built site also works under /pathlab/ on GitHub Pages
  base: './',
  test: {
    // Unit tests only, the browser tests in e2e/ run with Playwright
    include: ['tests/**/*.test.ts'],
  },
})
