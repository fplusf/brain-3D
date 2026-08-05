import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Served from https://fplusf.github.io/brain-3D/, not the domain root, so every
  // asset URL Vite emits has to carry the repo name.
  base: '/brain-3D/',
})
