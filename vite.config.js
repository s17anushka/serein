import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  base: './', // so the built app loads from file:// inside Electron
  server: { port: 5173, strictPort: true },
  optimizeDeps: { include: ['@smartspectra/node-sdk/renderer', '@smartspectra/node-sdk/messages'] },
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] })
  ],
})
