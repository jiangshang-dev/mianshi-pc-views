export type SearchContentType = 'question' | 'book' | 'column' | 'post'

export type SearchSort = 'default' | 'latest' | 'favorite'

export type SearchTimeRange = 'all' | '1d' | '7d' | '30d' | '365d'

export interface SearchRequest {
  keyword: string
  types?: string[]
  categories?: string[]
  timeRange?: SearchTimeRange | string
  sort?: SearchSort
  page: number
  pageSize: number
}

export interface SearchResultItem {
  id: string | number
  type: SearchContentType
  title: string
  summary?: string
  cover?: string
  avatar?: string
  author?: string
  publisher?: string
  tags?: string[]
  views?: number
  favorites?: number
  comments?: number
  likes?: number
  readers?: number
  publishTime?: string
}

export interface SearchTypeAgg {
  type: string
  label: string
  count: number
}

export interface SearchCategoryAgg {
  id: string
  name: string
  count: number
}

export interface SearchAggregations {
  types?: SearchTypeAgg[]
  categories?: SearchCategoryAgg[]
  total?: number
}

export interface SearchResponse {
  total: number
  list: SearchResultItem[]
  aggregations?: SearchAggregations
  related?: string[]
}
