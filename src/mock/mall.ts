import type { MallCategoryItem, MallPointsInfo, MallProductItem } from '@/types/mall'

export const mallCategories: MallCategoryItem[] = [
  { id: 'all', name: '全部商品', icon: '🛒' },
  { id: 'member', name: '会员权益', icon: '👑' },
  { id: 'material', name: '学习资料', icon: '📚' },
  { id: 'goods', name: '实物周边', icon: '🎁' },
  { id: 'digital', name: '电子礼物', icon: '🎫' },
  { id: 'tool', name: '开发工具', icon: '🧰' },
  { id: 'life', name: '生活好物', icon: '☕' },
]

export const mockPointsInfo: MallPointsInfo = {
  points: 2580,
  checkinReward: 10,
  streak: 7,
  todayChecked: false,
}

export const mockProducts: MallProductItem[] = [
  { id: 'm1', name: '7天会员', cover: '👑', points: 666, categoryId: 'member', recommended: true },
  { id: 'm2', name: '技术电子书合集', cover: '📖', points: 1500, categoryId: 'material', recommended: true },
  { id: 'm3', name: '码上Offer定制T恤', cover: '👕', points: 3000, categoryId: 'goods', recommended: true },
  { id: 'm4', name: '程序员桌面摆件', cover: '🪴', points: 2800, categoryId: 'goods', isNew: true },
  { id: 'm5', name: 'GitHub Copilot月卡', cover: '🤖', points: 6000, categoryId: 'tool', recommended: true },
  { id: 'm6', name: '机械键盘', cover: '⌨️', points: 12000, categoryId: 'goods' },
  { id: 'm7', name: '咖啡兑换券', cover: '☕', points: 800, categoryId: 'life', isNew: true },
  { id: 'm8', name: '鼠标垫', cover: '🖱️', points: 1200, categoryId: 'goods' },
  { id: 'm9', name: '面试题精选 PDF', cover: '📄', points: 500, categoryId: 'material', isNew: true },
  { id: 'm10', name: '30天会员', cover: '💎', points: 1999, categoryId: 'member' },
  { id: 'm11', name: 'JetBrains 月卡', cover: '🧠', points: 4500, categoryId: 'tool' },
  { id: 'm12', name: '蓝牙耳机', cover: '🎧', points: 8000, categoryId: 'life' },
]
