import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// base './' so the build works from the GitHub Pages sub-path (/interactive-comments-section/)
export default defineConfig({
  base: './',
  plugins: [react()],
});
