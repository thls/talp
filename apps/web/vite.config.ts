import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const backendHost = process.env.VITE_API_HOST ?? 'localhost';
const backendPort = process.env.VITE_API_PORT ?? '4000';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Mantém o contrato /api/* para o backend.
      '/api': `http://${backendHost}:${backendPort}`,
    },
  },
});

