import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// 前端开发配置：API 代理到后端 5239
export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:5239',
        changeOrigin: true
      },
      '/Traffic': {
        target: 'http://127.0.0.1:5239',
        changeOrigin: true
      },
      // 后台生成的静态资源（图库/生肖图等）
      '/static/gallery': {
        target: 'http://127.0.0.1:5239',
        changeOrigin: true
      }
    }
  },
  build: {
    outDir: 'dist',
    chunkSizeWarningLimit: 2000
  }
})
