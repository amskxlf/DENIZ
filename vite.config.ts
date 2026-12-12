import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Allowed dev hosts come from the environment (__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS,
// supported by Vite 6.1+), so no host allowlist is hardcoded here.
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
  },
});
