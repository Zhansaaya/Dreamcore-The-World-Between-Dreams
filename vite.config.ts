import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Pre-bundle every dependency up front. Without this, Vite discovers some of
  // them only after the game starts and then force-reloads the page
  // ("optimized dependencies changed. reloading") — a visible full blink.
  optimizeDeps: {
    include: [
      'react',
      'react-dom/client',
      'react/jsx-runtime',
      'three',
      'three/examples/jsm/objects/Reflector.js',
      '@react-three/fiber',
      '@react-three/drei',
      '@react-three/postprocessing',
      'postprocessing',
      'framer-motion',
      'zustand',
    ],
  },
  server: {
    open: true,
    port: 5173,
    // node_modules changes (antivirus, sync tools) must never trigger reloads
    watch: { ignored: ['**/node_modules/**', '**/dist/**'] },
  },
  preview: { open: true, port: 4173 },
  build: { chunkSizeWarningLimit: 2500, sourcemap: false },
})
