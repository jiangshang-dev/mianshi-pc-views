export interface HomeQuickEntry {
  key: string
  title: string
  desc: string
  to: string
  tone: 'blue' | 'green' | 'orange' | 'pink' | 'yellow' | 'purple'
}

export interface HomeTechCategory {
  id: string
  name: string
  countLabel: string
  icon: string
  query?: string
}

export interface HomeBookItem {
  id: string
  title: string
  authorName: string
  coverUrl: string
  tag: string
}

export interface HomeTopicItem {
  id: string
  title: string
  heatLabel: string
  rank: number
}

export interface HomeRankUser {
  id: string
  nickname: string
  avatar: string
  points: number
  rank: number
}

export type HomeRankTab = 'week' | 'month' | 'all'

export interface BookItem {
  id: string
  categoryId?: string
  categoryName?: string
  title?: string
  subtitle?: string
  authorName?: string
  coverUrl?: string
  tag?: string
  viewCount?: number
  recommend?: boolean
  featured?: boolean
  fileUrl?: string
  pageCount?: number
  lastPage?: number
  percent?: number
}
