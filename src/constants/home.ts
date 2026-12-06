import type { HomeQuickEntry } from '@/types/home'

export const homeHotKeywords = [
  'Java',
  'MySQL',
  'Spring',
  'Redis',
  '系统设计',
  '前端',
  '大模型',
  '面试经验',
]

export const homeQuickEntries: HomeQuickEntry[] = [
  { key: 'bank', title: '面试题库', desc: '海量高频面试题', to: '/question', tone: 'blue' },
  { key: 'books', title: '技术图书', desc: '经典技术书籍', to: '/book', tone: 'green' },
  { key: 'blog', title: '精选专栏', desc: '优质技术文章', to: '/column', tone: 'orange' },
  { key: 'forum', title: '广场论坛', desc: '技术交流与分享', to: '/forum', tone: 'pink' },
  { key: 'video', title: '技术视频', desc: '面试与技术分享', to: '/video', tone: 'purple' },
  { key: 'mall', title: '积分商城', desc: '积分兑换好礼', to: '/mall', tone: 'yellow' },
]
