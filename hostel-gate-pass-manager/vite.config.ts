import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' makes the build work when opened from a sub-path (GitHub Pages
// project site) or from a file:// URL inside a Capacitor/Cordova APK shell.
export default defineConfig({
  plugins: [react()],
  base: './',
});
