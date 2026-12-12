import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Oldest browsers we support: Safari 15 (the last Safari available on macOS
// Catalina) and Chrome/Firefox/Edge of the same era. Pinning the transform
// target keeps both the dev server and the production build free of newer
// syntax those browsers cannot parse.
const browserTargets = ['safari15', 'chrome87', 'firefox78', 'edge88'];

// Allowed dev hosts come from the environment (__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS,
// supported by Vite 6.1+), so no host allowlist is hardcoded here.
export default defineConfig({
  plugins: [react()],
  esbuild: {
    target: browserTargets,
  },
  build: {
    target: browserTargets,
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
  },
});
