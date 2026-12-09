import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');

  return {
    plugins: [react()],
    define: {
      __APP_API_MODE__: JSON.stringify(env.VITE_API_MODE ?? ''),
      __APP_API_BASE_URL__: JSON.stringify(env.VITE_API_BASE_URL ?? ''),
    },
    server: {
      port: 5173,
    },
  };
});
