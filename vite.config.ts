import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base './' : le jeu fonctionne quel que soit le sous-dossier (GitHub Pages, Vercel, fichier local)
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { chunkSizeWarningLimit: 2000 },
})
