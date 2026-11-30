import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // reachable from a phone on the same Wi-Fi
    proxy: { '/api': 'http://localhost:8787' },
  },
  optimizeDeps: { exclude: ['@mediapipe/tasks-vision'] },
})
