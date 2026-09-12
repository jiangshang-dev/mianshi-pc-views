export interface BookCategoryItem {
  id: string
  name: string
}

export interface BookItem {
  id: string
  title: string
  author: string
  cover: string
  category: string
  readers: number
  summary: string
  isNew?: boolean
  recommended?: boolean
}
