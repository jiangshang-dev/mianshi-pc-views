import { get } from './http'
import { mockSearch, relatedFor } from '@/mock/search'
import { fileUrl } from '@/utils/format'
import type {
  SearchAggregations,
  SearchContentType,
  SearchRequest,
  SearchResponse,
  SearchResultItem,
} from '@/types/search'

/** 与 App GlobalSearchHit 对齐 */
export interface GlobalSearchHit {
  id?: string
  type?: string
  typeLabel?: string
  title?: string
  summary?: string
  categoryName?: string
  coverUrl?: string
  authorName?: string
}

/** 与 App GlobalSearchResult 对齐 */
export interface GlobalSearchResult {
  keyword?: string
  all?: GlobalSearchHit[]
  questions?: GlobalSearchHit[]
  books?: GlobalSearchHit[]
  blogs?: GlobalSearchHit[]
  forums?: GlobalSearchHit[]
}

function mapType(raw?: string): SearchContentType {
  const t = (raw || '').toLowerCase()
  if (t === 'book') return 'book'
  if (t === 'blog' || t === 'column') return 'column'
  if (t === 'forum' || t === 'post') return 'post'
  return 'question'
}

function mapHit(hit: GlobalSearchHit): SearchResultItem {
  const type = mapType(hit.type)
  return {
    id: hit.id || '',
    type,
    title: hit.title || '未命名',
    summary: hit.summary || '',
    cover: hit.coverUrl ? fileUrl(hit.coverUrl) : '',
    author: hit.authorName || '',
    tags: [hit.categoryName || hit.typeLabel || ''].filter(Boolean),
    publishTime: undefined,
  }
}

function buildAggregations(list: SearchResultItem[]): SearchAggregations {
  const countBy = (type: SearchContentType) => list.filter((i) => i.type === type).length
  const catMap = new Map<string, number>()
  list.forEach((item) => {
    ;(item.tags || []).forEach((tag) => catMap.set(tag, (catMap.get(tag) || 0) + 1))
  })
  const categories = Array.from(catMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([name, count]) => ({ id: name, name, count }))
  return {
    total: list.length,
    types: [
      { type: 'all', label: '全部类型', count: list.length },
      { type: 'question', label: '面试题', count: countBy('question') },
      { type: 'book', label: '技术图书', count: countBy('book') },
      { type: 'column', label: '专栏文章', count: countBy('column') },
      { type: 'post', label: '论坛帖子', count: countBy('post') },
    ],
    categories: [{ id: 'all', name: '全部分类', count: list.length }, ...categories],
  }
}

function sortList(list: SearchResultItem[], sort?: string) {
  const next = [...list]
  if (sort === 'latest') {
    next.sort((a, b) => Date.parse(b.publishTime || '') - Date.parse(a.publishTime || ''))
  } else if (sort === 'favorite') {
    next.sort((a, b) => (b.favorites || 0) - (a.favorites || 0))
  }
  return next
}

/** 与 App GlobalSearchRepository.search 一致：GET /api/search?keyword=&size= */
export async function fetchGlobalSearch(keyword: string, size = 50): Promise<GlobalSearchResult> {
  return get<GlobalSearchResult>('/api/search', { keyword, size })
}

export async function searchAll(params: SearchRequest): Promise<SearchResponse> {
  const keyword = (params.keyword || '').trim()
  if (!keyword) {
    return { total: 0, list: [], aggregations: buildAggregations([]), related: [] }
  }

  let merged: SearchResultItem[] = []
  try {
    const raw = await fetchGlobalSearch(keyword, Math.max(30, params.pageSize * 5))
    const all = raw.all?.length
      ? raw.all
      : [
          ...(raw.questions || []),
          ...(raw.books || []),
          ...(raw.blogs || []),
          ...(raw.forums || []),
        ]
    merged = all.map(mapHit).filter((i) => i.id)
  } catch {
    merged = mockSearch(keyword).list
  }

  const types = (params.types || []).filter((t) => t && t !== 'all')
  const categories = (params.categories || []).filter((c) => c && c !== 'all')

  let filtered = merged.filter((item) => {
    if (types.length && !types.includes(item.type)) return false
    if (categories.length && !(item.tags || []).some((t) => categories.includes(t))) return false
    return true
  })

  filtered = sortList(filtered, params.sort)
  const aggregations = buildAggregations(merged)
  const page = Math.max(1, params.page || 1)
  const pageSize = Math.max(1, params.pageSize || 10)
  const start = (page - 1) * pageSize

  return {
    total: filtered.length,
    list: filtered.slice(start, start + pageSize),
    aggregations,
    related: relatedFor(keyword),
  }
}
