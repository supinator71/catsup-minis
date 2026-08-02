import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

/**
 * `npm run build` produces a normal static site in dist/.
 * `npm run build:standalone` sets STANDALONE=1 and inlines everything into a single
 * dist-standalone/index.html you can double-click, email, or drop on any host.
 */
const standalone = process.env.STANDALONE === '1'

export default defineConfig({
  // Relative paths so the build works from a subfolder or straight off the filesystem.
  base: './',
  plugins: standalone ? [react(), viteSingleFile()] : [react()],
  build: standalone
    ? { outDir: 'dist-standalone', assetsInlineLimit: 100_000_000, cssCodeSplit: false }
    : {},
})
