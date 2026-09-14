import { defineConfig, loadEnv, type Plugin, type Connect } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'
import { copyFileSync, existsSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

/** 把 pdf.js worker 同步到 public，生产环境用固定 URL 加载 */
function copyPdfWorkerPlugin(): Plugin {
  const root = fileURLToPath(new URL('.', import.meta.url))
  const src = resolve(root, 'node_modules/pdfjs-dist/build/pdf.worker.min.mjs')
  const dest = resolve(root, 'public/pdf.worker.min.mjs')
  const sync = () => {
    if (!existsSync(src)) return
    mkdirSync(dirname(dest), { recursive: true })
    copyFileSync(src, dest)
  }
  return {
    name: 'copy-pdf-worker',
    buildStart: sync,
    configureServer() {
      sync()
    },
  }
}

/** 同源代理 OSS PDF，避免 pdf.js 跨域 Failed to fetch */
function pdfProxyPlugin(): Plugin {
  const handler: Connect.NextHandleFunction = async (req, res, next) => {
    if (!req.url?.startsWith('/__pdf_proxy')) {
      next()
      return
    }
    try {
      const incoming = new URL(req.url, 'http://localhost')
      const target = incoming.searchParams.get('url') || ''
      if (!/^https?:\/\//i.test(target)) {
        res.statusCode = 400
        res.end('invalid url')
        return
      }
      const host = new URL(target).hostname
      if (!host.includes('aliyuncs.com') && !host.includes('aliyun') && !host.startsWith('oss-')) {
        res.statusCode = 403
        res.end('host not allowed')
        return
      }
      const range = req.headers.range
      const upstream = await fetch(target, {
        headers: range ? { Range: String(range) } : undefined,
      })
      res.statusCode = upstream.status
      const ct = upstream.headers.get('content-type')
      if (ct) res.setHeader('Content-Type', ct)
      const len = upstream.headers.get('content-length')
      if (len) res.setHeader('Content-Length', len)
      const ar = upstream.headers.get('accept-ranges')
      if (ar) res.setHeader('Accept-Ranges', ar)
      const cr = upstream.headers.get('content-range')
      if (cr) res.setHeader('Content-Range', cr)
      res.setHeader('Cache-Control', 'public, max-age=3600')
      const buf = Buffer.from(await upstream.arrayBuffer())
      res.end(buf)
    } catch (e) {
      res.statusCode = 502
      res.end(`pdf proxy failed: ${(e as Error).message || e}`)
    }
  }

  return {
    name: 'pdf-cors-proxy',
    configureServer(server) {
      server.middlewares.use(handler)
    },
    configurePreviewServer(server) {
      server.middlewares.use(handler)
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const target = env.VITE_APP_API_BASE_URL || 'http://localhost:8080'
  return {
    plugins: [vue(), copyPdfWorkerPlugin(), pdfProxyPlugin()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    build: {
      assetsInlineLimit: 0,
    },
    server: {
      port: 5173,
      proxy: {
        // 图书 PDF：同源反代阿里云 OSS（与生产 Nginx /oss-proxy/ 对齐）
        '/oss-proxy': {
          target: 'https://mymianshioffer.oss-cn-beijing.aliyuncs.com',
          changeOrigin: true,
          secure: true,
          rewrite: (p) => p.replace(/^\/oss-proxy/, ''),
        },
        '/csSocket': {
          target,
          changeOrigin: true,
          ws: true,
        },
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
