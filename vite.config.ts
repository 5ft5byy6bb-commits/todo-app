import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // GitHub Pages serves the app from /todo-app/; other hosts serve it from the root.
  base: process.env.BASE_PATH ?? '/',
})
