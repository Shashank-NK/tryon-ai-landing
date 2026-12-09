import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// base './' lets the built site work from any sub-path,
// e.g. https://<user>.github.io/tryon-ai-landing/
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    // three.js is ~250 KB gzipped and only loads with the 3D background
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        // keep the heavy 3D code in its own file so pages load fast
        manualChunks: (id) =>
          id.includes('node_modules/three') || id.includes('@react-three') ? 'three' : undefined,
      },
    },
  },
})
