import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'


// https://vite.dev/config/
export default defineConfig(({ mode, isPreview }) => {
  const fileEnv = loadEnv(mode, process.cwd(), "VITE_");
  const devEnv = isPreview ? loadEnv("development", process.cwd(), "VITE_") : {};
  const backendOrigin =
    process.env.VITE_BACKEND_ORIGIN ||
    fileEnv.VITE_BACKEND_ORIGIN ||
    devEnv.VITE_BACKEND_ORIGIN ||
    "http://localhost:8080";

  const apiProxy = {
    "/api": {
      target: backendOrigin,
      changeOrigin: true,
    },
    "/uploads": {
      target: backendOrigin,
      changeOrigin: true,
    },
  };

  return {
    plugins: [react(), tailwindcss()],

    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      }
    },

    server: {
      port: 3000,
      strictPort: true,
      proxy: apiProxy,
    },

    preview: {
      port: 3000,
      proxy: apiProxy,
    },
  };
})
