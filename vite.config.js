import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [react()],
  // 빌드 결과물은 기본적으로 GitHub Pages(https://<owner>.github.io/oss-payout-app/) 하위 경로 기준
  // Vercel 등 루트(/)에서 서비스할 때는 환경변수 VITE_BASE=/ 로 덮어씀
  base: command === 'build' ? (process.env.VITE_BASE ?? '/oss-payout-app/') : '/',
  server: {
    port: 3000,
    open: true,
  },
}))
