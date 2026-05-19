import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  assetsInclude: ['**/*.md'], // Говорим Vite, что .md — это ассет
  plugins: [react()],
})
