export interface ColumnCategoryItem {
  id: string
  name: string
}

export interface ColumnItem {
  id: string
  title: string
  author: string
  cover: string
  summary: string
  articleCount: number
  views: number
  price: number
  subscribed: boolean
  featured?: boolean
  tone?: 'orange' | 'green' | 'blue' | 'purple'
  categoryId: string
  publishedAt: string
  subscribers: number
}
