import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Client bundle only. Fixed, unhashed names so scripts/embed-client.mjs can inline
// them into the Worker; the Worker adds a content-hash query string for caching.
export default defineConfig({
  plugins: [react()],
  publicDir: false,
  build: {
    outDir: 'dist/client',
    emptyOutDir: true,
    cssCodeSplit: false,
    sourcemap: false,
    target: 'es2022',
    modulePreload: false,
    // app.js is one chunk by design (embedded into the Worker; code-splitting is rejected by
    // embed-client.mjs) and carries the compact search index, whose own budget is < 100 KiB gzip
    // (ci-guards). 557.8 kB at 513 terms; the limit leaves room for the 825-term v3 catalog.
    chunkSizeWarningLimit: 800,
    rolldownOptions: {
      input: 'src/client.tsx',
      output: {
        format: 'es',
        entryFileNames: 'assets/app.js',
        chunkFileNames: 'assets/app-[name].js',
        assetFileNames: (info) => (info.names?.[0]?.endsWith('.css') ? 'assets/app.css' : 'assets/[name][extname]'),
        codeSplitting: false,
      },
    },
  },
});
