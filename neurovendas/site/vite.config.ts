import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// O site sai num arquivo só (dist/index.html). As demos dos componentes ficam à parte: npm run build:demos
export default defineConfig(({ mode }) =>
  mode === 'demos'
    ? { base: '/', plugins: [react()], build: { outDir: 'dist-demos', rollupOptions: { input: ['progress-metric-card/index.html', 'carteira/index.html', 'indicator-chart/index.html', 'painel/index.html'] } } }
    : { base: './', plugins: [react(), viteSingleFile()] },
)
