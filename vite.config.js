import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: './',
   server: {

    allowedHosts: [

      '6ef0-2401-4900-1c53-3758-5c09-efa7-8667-69df.ngrok-free.app'

    ],

  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
})
