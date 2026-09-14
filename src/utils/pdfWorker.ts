import * as pdfjsLib from 'pdfjs-dist'

let ready: Promise<string> | null = null
let blobUrl: string | null = null

/** public/ 下的原始 worker，避免 node_modules ?url 被 Vite 注入 /@vite/client */
function publicWorkerUrl(): string {
  const base = import.meta.env.BASE_URL || '/'
  return `${base.endsWith('/') ? base : `${base}/`}pdf.worker.min.mjs`
}

/**
 * 开发：public 有正确 MIME，可直接用 URL。
 * 生产：Nginx 常把 .mjs 标成 octet-stream，拉成 Blob(text/javascript) 绕过。
 * 切勿用 `pdfjs-dist/...mjs?url` 再 Blob——开发态内容含 /@vite/client，Worker 会挂。
 */
export function ensurePdfWorker(): Promise<string> {
  if (!ready) {
    ready = (async () => {
      const url = publicWorkerUrl()
      if (import.meta.env.DEV) {
        pdfjsLib.GlobalWorkerOptions.workerSrc = url
        return url
      }
      try {
        const res = await fetch(url)
        if (!res.ok) {
          throw new Error(`pdf worker HTTP ${res.status}`)
        }
        const buf = await res.arrayBuffer()
        if (blobUrl) {
          URL.revokeObjectURL(blobUrl)
        }
        blobUrl = URL.createObjectURL(new Blob([buf], { type: 'text/javascript' }))
        pdfjsLib.GlobalWorkerOptions.workerSrc = blobUrl
        return blobUrl
      } catch {
        pdfjsLib.GlobalWorkerOptions.workerSrc = url
        return url
      }
    })()
  }
  return ready
}
