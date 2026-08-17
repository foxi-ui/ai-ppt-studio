// Chrome 插件专用构建配置：相对资源路径（chrome-extension:// 协议下可正常加载）
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: 'extension',
    emptyOutDir: true,
    chunkSizeWarningLimit: 1200,
  },
})
