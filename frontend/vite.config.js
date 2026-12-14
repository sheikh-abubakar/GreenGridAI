import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // The backend's CORS list allows port 5173, so fail loudly instead of drifting to 5174.
  server: { port: 5173, strictPort: true },
  preview: { port: 3000, strictPort: true },
})
