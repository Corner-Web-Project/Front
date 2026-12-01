import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // 개발 서버(npm run dev)에서만 동작: /api/** 요청을 Spring Boot(8080)로 넘긴다.
    // .env.local 에서 VITE_API_BASE_URL 을 비워 두면 프론트가 /api 를 같은 주소로 호출해 이 proxy 를 탄다.
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        configure: (proxy) => {
          // 브라우저 입장에선 같은 주소라 CORS 가 필요 없다. Origin 을 떼서 Vite 포트가 5173 이 아니어도
          // 백엔드 CorsConfig 허용 목록에 막히지 않게 한다.
          proxy.on('proxyReq', (proxyReq) => proxyReq.removeHeader('origin'))
        },
      },
    },
  },
})
