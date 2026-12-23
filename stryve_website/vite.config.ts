import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    // three.js is a single lazily loaded chunk; it is big by nature.
    chunkSizeWarningLimit: 1000,
  },
})
