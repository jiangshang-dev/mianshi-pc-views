export interface ForumBoardItem {
  id: string
  name: string
  icon: string
}

export interface ForumPostItem {
  id: string
  title: string
  summary: string
  author: string
  avatar: string
  publishedAt: string
  tags: string[]
  views: number
  comments: number
  likes: number
  boardId: string
  hot?: boolean
}

export interface ForumHotItem {
  id: string
  title: string
  rank: number
}

export interface ForumUserItem {
  id: string
  nickname: string
  avatar: string
  tag: string
  followed: boolean
}
