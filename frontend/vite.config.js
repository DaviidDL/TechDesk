
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Configuración del frontend TechDesk
const apiProxy = {
  '/api': {
    target: 'http://localhost:3000',
    changeOrigin: true,
  },
}

export default defineConfig({
  plugins: [react()],

  // Proxy para desarrollo
  server: {
    proxy: apiProxy,
  },

  // Proxy para probar la versión compilada
  preview: {
    proxy: apiProxy,
  },
})
