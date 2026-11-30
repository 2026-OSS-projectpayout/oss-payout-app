import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [react()],
  // 빌드 결과물은 GitHub Pages(https://<owner>.github.io/oss-payout-app/) 하위 경로 기준
  base: command === 'build' ? '/oss-payout-app/' : '/',
  server: {
    port: 3000,
    open: true,
  },
}))
