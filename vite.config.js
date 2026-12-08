import { defineConfig } from 'vite';

// base './' keeps every asset path relative, so the build works on
// GitHub Pages project sites (/repo-name/) as well as a custom domain.
export default defineConfig({
  base: './',
  server: { open: true, port: 5173 },
  build: {
    outDir: 'dist',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          gsap: ['gsap', 'gsap/ScrollTrigger', 'gsap/SplitText'],
        },
      },
    },
  },
});
