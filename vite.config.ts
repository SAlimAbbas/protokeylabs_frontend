import { defineConfig, loadEnv, Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'
import path from 'node:path'

function syncDistCspOrigin(apiUrl: string): Plugin {
  return {
    name: 'sync-dist-csp-origin',
    closeBundle() {
      if (!apiUrl || !apiUrl.startsWith('https://')) return
      let origin = ''
      try {
        origin = new URL(apiUrl).origin
      } catch {
        return
      }
      if (!origin || origin === 'https://api.example.com') return
      const distHeaders = path.resolve(__dirname, 'dist/_headers')
      if (!fs.existsSync(distHeaders)) return
      const content = fs.readFileSync(distHeaders, 'utf8')
      fs.writeFileSync(distHeaders, content.replaceAll('https://api.example.com', origin), 'utf8')
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  return {
    plugins: [
      react(),
      tailwindcss(),
      syncDistCspOrigin(env.VITE_API_URL || ''),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      port: 3000,
      host: true,
      proxy: {
        '/api': {
          target: 'http://127.0.0.1:8000',
          changeOrigin: true,
        },
        '/sanctum': {
          target: 'http://127.0.0.1:8000',
          changeOrigin: true,
        },
      },
    },
  }
})
