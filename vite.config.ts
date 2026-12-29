import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  // Explicit root base avoids wrong chunk URLs on hosts that set a subpath in rare misconfigs.
  base: '/',
  appType: 'spa',
  plugins: [
    react(),
    {
      name: 'strip-index-crossorigin',
      // Vite always injects `crossorigin` on the main script/link; that can break module
      // execution in some edge environments (certain mobile browsers / corporate proxies)
      // when CORS on static subresources is misconfigured. Same-origin fetches do not need it.
      transformIndexHtml(html) {
        return html.replaceAll(' crossorigin', '')
      },
    },
  ],
  test: { include: ['src/**/*.test.ts'] },
  server: {
    // OneDrive, network drives, and some Windows setups break native file watching; set
    // VITE_WATCH_POLLING=1 in .env.local if the dev server misses updates or the UI feels "stuck."
    watch: {
      usePolling: process.env.VITE_WATCH_POLLING === '1',
    },
  },
  build: {
    // Safer on CDNs; avoids overly modern syntax surprises in some browsers.
    target: 'es2020',
    // Vite 8: `rollupOptions` → `rolldownOptions`. Single bundle replaces deprecated Rollup
    // `output.inlineDynamicImports` with Rolldown `output.codeSplitting: false`.
    rolldownOptions: {
      output: {
        codeSplitting: false,
      },
    },
  },
})
