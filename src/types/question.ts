export interface QuestionCategoryItem {
  id: string
  name: string
  count: number
  icon: string
}

export interface QuestionFilterOption {
  id: string
  label: string
  count?: number
}

export type QuestionDifficulty = 'easy' | 'medium' | 'hard'

export interface QuestionItem {
  id: string
  title: string
  difficulty: QuestionDifficulty
  tags: string[]
  views: number
  favorites: number
  hot: number
  source: 'hot' | 'latest' | 'frequent'
  categoryIds: string[]
}

export interface QuestionTabCount {
  all: number
  frequent: number
  latest: number
}
