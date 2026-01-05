import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import {API_BASE_URL} from "./src/config/api.js";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: `${API_BASE_URL}`,
        changeOrigin: true,
      },
      '/logout': {
        target: `${API_BASE_URL}`,
        changeOrigin: true,
      },
      '/oauth2': {
        target: `${API_BASE_URL}`,
        changeOrigin: true,
      }
    }
  }
})