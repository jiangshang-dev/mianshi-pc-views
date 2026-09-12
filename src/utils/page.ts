/** 兼容接口返回数组或分页对象 */
export function asRecords<T>(raw: { records?: T[] } | T[] | null | undefined): T[] {
  if (!raw) return []
  if (Array.isArray(raw)) return raw
  return raw.records || []
}

export function asTotal(raw: { total?: number; records?: unknown[] } | unknown[] | null | undefined, fallback = 0) {
  if (!raw) return fallback
  if (Array.isArray(raw)) return raw.length
  return raw.total ?? raw.records?.length ?? fallback
}

export function formatCount(n?: number) {
  const v = n || 0
  if (v >= 10000) return `${(v / 10000).toFixed(1).replace(/\.0$/, '')}w`
  return String(v)
}

export function mapDifficulty(raw?: string): 'easy' | 'medium' | 'hard' {
  const t = (raw || '').toLowerCase()
  if (t.includes('简') || t.includes('easy') || t === '1') return 'easy'
  if (t.includes('困') || t.includes('hard') || t === '3') return 'hard'
  return 'medium'
}
