export interface MallCategoryItem {
  id: string
  name: string
  icon: string
}

export interface MallProductItem {
  id: string
  name: string
  cover: string
  points: number
  categoryId: string
  isNew?: boolean
  recommended?: boolean
}

export interface MallPointsInfo {
  points: number
  checkinReward: number
  streak: number
  todayChecked: boolean
}
