import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const target = env.VITE_APP_API_BASE_URL || 'http://localhost:8080'
  return {
    plugins: [vue()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target,
          changeOrigin: true,
          timeout: 600000,
          proxyTimeout: 600000,
          configure(proxy) {
            proxy.on('proxyRes', (proxyRes, _req, res) => {
              const ct = String(proxyRes.headers['content-type'] || '')
              if (ct.includes('text/event-stream')) {
                proxyRes.headers['cache-control'] = 'no-cache, no-store, no-transform'
                proxyRes.headers['x-accel-buffering'] = 'no'
                proxyRes.headers['content-encoding'] = 'identity'
                res.flushHeaders?.()
              }
            })
          },
        },
        '/user/auth': { target, changeOrigin: true },
        '/user/profile': { target, changeOrigin: true },
        '/user/account': { target, changeOrigin: true },
        '/user/upload': { target, changeOrigin: true },
        '/user/common': { target, changeOrigin: true },
        '/user/feedback': { target, changeOrigin: true },
        '/user/public': { target, changeOrigin: true },
        '/sys': { target, changeOrigin: true },
        '/jeecg-boot': { target, changeOrigin: true },
        '/jeecgboot': { target, changeOrigin: true },
      },
    },
  }
})
