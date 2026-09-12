import type {
  HomeBookItem,
  HomeQuickEntry,
  HomeRankUser,
  HomeTechCategory,
  HomeTopicItem,
} from '@/types/home'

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
  { key: 'bank', title: '面试题库', desc: '海量高频面试题', to: '/question-bank', tone: 'blue' },
  { key: 'books', title: '技术图书', desc: '经典技术书籍', to: '/books', tone: 'green' },
  { key: 'blog', title: '精选专栏', desc: '优质技术文章', to: '/columns', tone: 'orange' },
  { key: 'forum', title: '广场论坛', desc: '技术交流与分享', to: '/square', tone: 'pink' },
  { key: 'mall', title: '积分商城', desc: '积分兑换好礼', to: '/points-mall', tone: 'yellow' },
]

export const mockTechCategories: HomeTechCategory[] = [
  { id: 'java', name: 'Java', countLabel: '12341 道题', icon: '☕', query: 'Java' },
  { id: 'backend', name: '后端开发', countLabel: '9862 道题', icon: '🛠️', query: '后端' },
  { id: 'frontend', name: '前端开发', countLabel: '7421 道题', icon: '💻', query: '前端' },
  { id: 'db', name: '数据库', countLabel: '5310 道题', icon: '🗄️', query: '数据库' },
  { id: 'ai', name: '人工智能', countLabel: '4620 道题', icon: '🤖', query: '人工智能' },
  { id: 'spring', name: 'Spring', countLabel: '6201 道题', icon: '🍃', query: 'Spring' },
  { id: 'system', name: '系统设计', countLabel: '3890 道题', icon: '🏗️', query: '系统设计' },
  { id: 'distributed', name: '分布式', countLabel: '3156 道题', icon: '🕸️', query: '分布式' },
  { id: 'cloud', name: '云原生', countLabel: '2984 道题', icon: '☁️', query: '云原生' },
  { id: 'more', name: '更多分类', countLabel: '查看全部', icon: '⋯', query: '' },
]

export const mockFeaturedBooks: HomeBookItem[] = [
  {
    id: 'mock-book-1',
    title: '深入理解Java虚拟机',
    authorName: '周志明',
    coverUrl: '',
    tag: 'Java',
  },
  {
    id: 'mock-book-2',
    title: 'MySQL实战45讲',
    authorName: '林晓斌',
    coverUrl: '',
    tag: '数据库',
  },
  {
    id: 'mock-book-3',
    title: 'Spring Boot实战',
    authorName: '汪云飞',
    coverUrl: '',
    tag: 'Spring',
  },
  {
    id: 'mock-book-4',
    title: '高并发系统设计',
    authorName: '码上Offer',
    coverUrl: '',
    tag: '架构',
  },
  {
    id: 'mock-book-5',
    title: '深入浅出计算机网络',
    authorName: '码上Offer',
    coverUrl: '',
    tag: '网络',
  },
]

export const mockHotTopics: HomeTopicItem[] = [
  { id: 't1', title: 'Java 面试高频考点总结', heatLabel: '1.2w', rank: 1 },
  { id: 't2', title: 'Spring Boot 3.0 有哪些新特性？', heatLabel: '8.6k', rank: 2 },
  { id: 't3', title: '你是如何准备大厂面试的？', heatLabel: '6.3k', rank: 3 },
  { id: 't4', title: '程序员如何提升软实力？', heatLabel: '5.1k', rank: 4 },
  { id: 't5', title: 'AI 会取代程序员吗？', heatLabel: '4.8k', rank: 5 },
]

export const mockRankWeek: HomeRankUser[] = [
  { id: 'u1', nickname: '程序员小明', avatar: '', points: 12340, rank: 1 },
  { id: 'u2', nickname: '代码搬砖人', avatar: '', points: 10560, rank: 2 },
  { id: 'u3', nickname: '前端小熊', avatar: '', points: 9821, rank: 3 },
  { id: 'u4', nickname: 'Java追梦者', avatar: '', points: 8904, rank: 4 },
  { id: 'u5', nickname: 'AI探索者', avatar: '', points: 7620, rank: 5 },
]

export const mockRankMonth: HomeRankUser[] = [
  { id: 'u2', nickname: '代码搬砖人', avatar: '', points: 28600, rank: 1 },
  { id: 'u1', nickname: '程序员小明', avatar: '', points: 27120, rank: 2 },
  { id: 'u5', nickname: 'AI探索者', avatar: '', points: 24310, rank: 3 },
  { id: 'u3', nickname: '前端小熊', avatar: '', points: 22108, rank: 4 },
  { id: 'u4', nickname: 'Java追梦者', avatar: '', points: 19880, rank: 5 },
]

export const mockRankAll: HomeRankUser[] = [
  { id: 'u1', nickname: '程序员小明', avatar: '', points: 98620, rank: 1 },
  { id: 'u5', nickname: 'AI探索者', avatar: '', points: 87440, rank: 2 },
  { id: 'u2', nickname: '代码搬砖人', avatar: '', points: 81200, rank: 3 },
  { id: 'u4', nickname: 'Java追梦者', avatar: '', points: 75660, rank: 4 },
  { id: 'u3', nickname: '前端小熊', avatar: '', points: 70110, rank: 5 },
]
