import { getToken } from '@/utils/auth'
import type { ChunkUploadResult } from '@/types/models'

const base = import.meta.env.DEV ? '' : import.meta.env.VITE_APP_API_BASE_URL || ''
const CHUNK_SIZE = 5 * 1024 * 1024
const CONCURRENCY = 3

export interface ChunkProgress {
  percent: number
  uploadedBytes: number
  totalBytes: number
  speed: number
}

interface ChunkSession {
  uploadId: string
  objectKey: string
  fileName: string
  fileSize: number
  chunkSize: number
  totalParts: number
  uploadedParts: number[]
}

function headers(): Record<string, string> {
  const token = getToken()
  const result: Record<string, string> = { Accept: 'application/json', 'X-Login-Device': 'PC Web' }
  if (token) {
    result.Authorization = `Bearer ${token}`
    result['X-Access-Token'] = token
  }
  return result
}

async function parse<T>(resp: Response): Promise<T> {
  const data = (await resp.json().catch(() => ({}))) as {
    success?: boolean
    message?: string
    result?: T
    data?: T
  }
  if (!resp.ok || data.success === false) {
    throw new Error(data.message || `上传失败（${resp.status}）`)
  }
  return (data.result ?? data.data ?? data) as T
}

function partSize(file: File, chunkSize: number, partNumber: number) {
  const begin = (partNumber - 1) * chunkSize
  return Math.min(chunkSize, file.size - begin)
}

/**
 * RustFS 分片上传：初始化 -> 并发上传分片 -> 合并。
 * 同一文件指纹重复上传时会从已上传分片断点续传。
 */
export async function uploadVideoInChunks(
  file: File,
  onProgress?: (progress: ChunkProgress) => void,
): Promise<ChunkUploadResult> {
  const init: ChunkSession = await parse(
    await fetch(`${base}/sys/common/upload/init`, {
      method: 'POST',
      headers: { ...headers(), 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fileName: file.name,
        fileSize: file.size,
        chunkSize: CHUNK_SIZE,
        biz: 'mianshi/video',
        contentType: file.type || 'application/octet-stream',
        fingerprint: `${file.name}_${file.size}_${file.lastModified}`,
      }),
    }),
  )
  const chunkSize = Number(init.chunkSize || CHUNK_SIZE)
  const done = new Set(init.uploadedParts || [])
  let uploadedBytes = 0
  for (const n of done) uploadedBytes += partSize(file, chunkSize, n)
  const startedAt = Date.now()

  const report = () => {
    const seconds = Math.max((Date.now() - startedAt) / 1000, 0.1)
    const speed = uploadedBytes / seconds
    onProgress?.({
      percent: file.size ? Math.min(99, (uploadedBytes / file.size) * 100) : 0,
      uploadedBytes,
      totalBytes: file.size,
      speed,
    })
  }
  report()

  const pending: number[] = []
  for (let i = 1; i <= init.totalParts; i++) {
    if (!done.has(i)) pending.push(i)
  }
  let cursor = 0
  const workers = Array.from({ length: Math.min(CONCURRENCY, Math.max(pending.length, 1)) }).map(async () => {
    while (cursor < pending.length) {
      const partNumber = pending[cursor++]
      const begin = (partNumber - 1) * chunkSize
      const blob = file.slice(begin, Math.min(begin + chunkSize, file.size))
      const form = new FormData()
      form.append('file', new File([blob], `${file.name}.part${partNumber}`, { type: file.type }))
      await parse<unknown>(
        await fetch(
          `${base}/sys/common/upload/chunk?uploadId=${encodeURIComponent(init.uploadId)}&partNumber=${partNumber}`,
          { method: 'POST', headers: headers(), body: form },
        ),
      )
      uploadedBytes += blob.size
      report()
    }
  })
  await Promise.all(workers)

  onProgress?.({ percent: 100, uploadedBytes: file.size, totalBytes: file.size, speed: 0 })
  return parse<ChunkUploadResult>(
    await fetch(`${base}/sys/common/upload/complete?uploadId=${encodeURIComponent(init.uploadId)}`, {
      method: 'POST',
      headers: headers(),
    }),
  )
}
