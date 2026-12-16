import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base so the same build works on Vercel (root) and GitHub Pages (subpath).
export default defineConfig({
  base: './',
  plugins: [react()],
});
