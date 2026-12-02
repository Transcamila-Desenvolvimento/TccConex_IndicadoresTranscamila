import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

function versaoPublicada(): string {
  const raiz = fileURLToPath(new URL('..', import.meta.url))
  try {
    const tag = execSync('git describe --tags --abbrev=0 --match v[0-9]*', {
      cwd: raiz,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim()
    if (tag) return tag
  } catch {
    // Clone sem tags: vale o número gravado no repositório.
  }
  return readFileSync(new URL('../docs/versao.txt', import.meta.url), 'utf8').trim()
}

// https://vite.dev/config/
export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(versaoPublicada()),
  },
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    // Permite acesso via IP da rede, ngrok, Cloudflare Tunnel etc.
    allowedHosts: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8001',
        changeOrigin: true,
        // Envio de proposta (PDF + Gmail) pode passar de 30s.
        timeout: 180_000,
        proxyTimeout: 180_000,
      },
      '/ws': {
        target: 'ws://127.0.0.1:8001',
        ws: true,
        changeOrigin: true,
      },
    },
  },
})
