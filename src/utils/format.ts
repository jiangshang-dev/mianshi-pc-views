import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/zh-cn'

dayjs.extend(relativeTime)
dayjs.locale('zh-cn')

export function fileUrl(path?: string | null) {
  if (!path) return ''
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) return path
  const base = import.meta.env.DEV ? '' : (import.meta.env.VITE_APP_API_BASE_URL || '')
  const normalized = path.replace(/\\/g, '/').replace(/^\/+/, '')
  if (normalized.startsWith('user/common/static/')) return `${base}/${normalized}`
  if (normalized.startsWith('sys/common/static/')) return `${base}/${normalized}`
  return `${base}/user/common/static/${normalized}`
}

/** 与鸿蒙 App BookMedia.resolve 对齐，优先走 /sys/common/static */
export function bookFileUrl(path?: string | null) {
  if (!path) return ''
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('blob:')) return path
  const base = import.meta.env.DEV ? '' : (import.meta.env.VITE_APP_API_BASE_URL || '')
  let value = path.replace(/\\/g, '/')
  if (value.startsWith('/')) {
    if (value.startsWith('/sys/') || value.startsWith('/user/') || value.startsWith('/jeecg-boot/') || value.startsWith('/jeecgboot/')) {
      return `${base}${value}`
    }
    value = value.slice(1)
  }
  if (value.startsWith('sys/common/static/') || value.startsWith('user/common/static/')) {
    return `${base}/${value}`
  }
  return `${base}/sys/common/static/${value}`
}

/** 把 OSS 绝对地址改成同源 /oss-proxy/...，开发走 Vite，生产走 Nginx */
export function ossSameOriginUrl(path?: string | null) {
  const url = bookFileUrl(path)
  if (!url) return ''
  if (url.startsWith('/') && !url.startsWith('//')) return url
  try {
    const parsed = new URL(url, typeof window !== 'undefined' ? window.location.origin : 'http://localhost')
    const host = parsed.hostname
    const isOss =
      host.includes('aliyuncs.com') || host.includes('aliyun') || host.startsWith('oss-')
    if (!isOss) return ''
    const segs = parsed.pathname.split('/').map((s) => {
      if (!s) return ''
      try {
        return encodeURIComponent(decodeURIComponent(s))
      } catch {
        return encodeURIComponent(s)
      }
    })
    return `/oss-proxy${segs.join('/')}${parsed.search || ''}`
  } catch {
    return ''
  }
}

/** pdf.js 可读地址：优先同源 OSS 代理；开发可再走 /__pdf_proxy */
export function pdfReadableUrl(path?: string | null) {
  const viaOss = ossSameOriginUrl(path)
  if (viaOss) return viaOss
  const url = bookFileUrl(path)
  if (!url) return ''
  if (url.startsWith('blob:') || url.startsWith('data:')) return url
  if (url.startsWith('/') && !url.startsWith('//')) return url
  try {
    const parsed = new URL(url, typeof window !== 'undefined' ? window.location.origin : 'http://localhost')
    if (typeof window !== 'undefined' && parsed.origin === window.location.origin) return url
    if (import.meta.env.DEV && (parsed.protocol === 'http:' || parsed.protocol === 'https:')) {
      return `/__pdf_proxy?url=${encodeURIComponent(parsed.toString())}`
    }
    return parsed.toString()
  } catch {
    /* ignore */
  }
  return url
}

/** 同源图书 PDF（后端转发 OSS；需后端已部署 /api/book/{id}/file） */
export function bookPdfApiUrl(bookId: string | number) {
  if (!bookId) return ''
  const path = `/api/book/${bookId}/file`
  if (import.meta.env.DEV) return path
  const base = (import.meta.env.VITE_APP_API_BASE_URL || '').replace(/\/$/, '')
  return `${base}${path}`
}

/** 图书阅读页新标签打开 */
export function openBookReader(id: string | number) {
  if (!id) return
  const url = `${window.location.origin}/book/${id}`
  window.open(url, '_blank', 'noopener,noreferrer')
}

export function fromNow(value?: string) {
  if (!value) return ''
  const d = dayjs(value)
  return d.isValid() ? d.fromNow() : value
}

export function formatTime(value?: string) {
  if (!value) return ''
  const d = dayjs(value)
  return d.isValid() ? d.format('YYYY-MM-DD HH:mm') : value
}

/** 会员到期时间戳（毫秒，兼容数字字符串）；非法返回空串 */
export function formatExpireDateTime(ts?: number | string | null) {
  if (ts === undefined || ts === null || ts === '') return ''
  const n = typeof ts === 'number' ? ts : Number(String(ts).trim())
  if (!Number.isFinite(n) || n <= 0) return ''
  // 兼容秒级时间戳
  const ms = n < 1e12 ? n * 1000 : n
  const d = dayjs(ms)
  return d.isValid() ? d.format('YYYY-MM-DD HH:mm') : ''
}

/** 会员有效期文案：永久 / 有效期至 … / 空 */
export function memberExpireLabel(me?: {
  member?: boolean
  lifetime?: boolean
  expireTime?: number | string | null
} | null) {
  if (!me?.member) return ''
  if (me.lifetime) return '永久有效，尊享全部会员权益'
  const text = formatExpireDateTime(me.expireTime)
  return text ? `有效期至 ${text}` : '会员权益生效中'
}

export function fenText(fen?: number) {
  const v = fen ?? 0
  return `¥${(v / 100).toFixed(2)}`
}

export function pointsText(points?: number) {
  const v = points ?? 0
  return v <= 0 ? '免费' : `${v} 积分`
}

export function productPrice(payType?: string, points?: number, cashFen?: number) {
  const pay = payType || 'points'
  const pts = points ?? 0
  const cash = cashFen ?? 0
  if (pay === 'both') return `${pointsText(pts)} / ${cash <= 0 ? '免费' : fenText(cash)}`
  if (pay === 'cash') return cash <= 0 ? '免费' : fenText(cash)
  return pointsText(pts)
}

export function goodsLabel(type?: string) {
  if (type === 'physical') return '实物'
  if (type === 'pan') return '网盘'
  return '虚拟'
}

export function orderStatusLabel(status?: string) {
  const map: Record<string, string> = {
    pending_pay: '待支付',
    paid: '待发货',
    shipped: '已发货',
    received: '已完成',
    cancelled: '已取消',
  }
  return status ? map[status] || status : ''
}

export function blogStatusLabel(status?: number) {
  if (status === 1) return '已上架'
  if (status === 2) return '已驳回'
  return '待审核'
}

export function countText(n?: number) {
  const v = n ?? 0
  if (v >= 10000) return `${(v / 10000).toFixed(1)}万`
  return String(v)
}

export function numText(n?: number) {
  return (n ?? 0).toLocaleString('zh-CN')
}
