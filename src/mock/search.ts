import type { SearchAggregations, SearchResultItem, SearchResponse } from '@/types/search'

const now = Date.now()

function daysAgo(n: number) {
  const d = new Date(now - n * 86400000)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export const HOT_KEYWORDS = [
  'Spring Boot',
  'Java',
  'Redis',
  'MySQL',
  'Linux',
  '微服务',
  '面试经验',
  '系统设计',
]

export const HOT_RANK = [
  { keyword: 'Spring Boot', count: '12.3k' },
  { keyword: 'Java面试', count: '10.8k' },
  { keyword: 'Redis缓存', count: '9.6k' },
  { keyword: 'MySQL索引', count: '8.9k' },
  { keyword: '微服务架构', count: '7.2k' },
  { keyword: 'Linux命令', count: '6.5k' },
  { keyword: 'Spring Cloud', count: '5.8k' },
  { keyword: '系统设计', count: '5.1k' },
  { keyword: '多线程', count: '4.6k' },
  { keyword: '计算机网络', count: '4.2k' },
]

export function relatedFor(keyword: string) {
  const q = keyword.trim() || '技术'
  return [
    `${q} 自动配置`,
    `${q} 启动流程`,
    `${q} 整合 MyBatis`,
    `${q} 项目部署`,
    `${q} 3 新特性`,
    `${q} 实战教程`,
  ]
}

const MOCK_LIST: SearchResultItem[] = [
  {
    id: 'q1',
    type: 'question',
    title: 'Spring Boot 的自动配置原理是什么？',
    summary:
      'Spring Boot 的自动配置是基于 Spring 的条件注解 @Conditional 和自动配置类 AutoConfiguration 实现的……',
    tags: ['Spring Boot', '自动配置', 'Spring'],
    views: 12000,
    favorites: 456,
    publishTime: daysAgo(3),
  },
  {
    id: 'c1',
    type: 'column',
    title: 'Spring Boot 3.x 新特性详解',
    summary: '本文详细介绍 Spring Boot 3.x 的新特性，包括 AOT、GraalVM 原生镜像支持……',
    tags: ['Spring Boot', 'Spring', '后端开发'],
    views: 8600,
    favorites: 320,
    publishTime: daysAgo(5),
  },
  {
    id: 'b1',
    type: 'book',
    title: 'Spring Boot 实战（第2版）',
    summary: '本书全面介绍了 Spring Boot 的核心功能与实战应用，适合有一定基础的开发者阅读。',
    author: '张三',
    publisher: '机械工业出版社',
    tags: ['Spring Boot', '实战', 'Java'],
    readers: 3200,
    favorites: 1100,
    publishTime: daysAgo(24),
    cover: '',
  },
  {
    id: 'p1',
    type: 'post',
    title: 'Spring Boot 项目部署到服务器的最佳实践',
    summary: '分享一下我最近在生产环境部署 Spring Boot 项目的经验，包括打包、配置、日志、监控等方面……',
    author: '程序员小明',
    avatar: '',
    tags: ['Spring Boot', '部署', 'Linux'],
    views: 5800,
    comments: 128,
    likes: 256,
    publishTime: daysAgo(3),
  },
]

export function mockSearch(keyword: string): SearchResponse {
  const q = keyword.trim().toLowerCase()
  const list = !q
    ? []
    : MOCK_LIST.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          (item.summary || '').toLowerCase().includes(q) ||
          (item.tags || []).some((t) => t.toLowerCase().includes(q)),
      )
  const filled = list.length ? list : q ? MOCK_LIST.map((item) => ({ ...item, title: item.title.replace(/Spring Boot/g, keyword) })) : []
  const aggregations: SearchAggregations = {
    total: filled.length || 1234,
    types: [
      { type: 'all', label: '全部类型', count: filled.length || 1234 },
      { type: 'question', label: '面试题', count: filled.filter((i) => i.type === 'question').length || 362 },
      { type: 'book', label: '技术图书', count: filled.filter((i) => i.type === 'book').length || 128 },
      { type: 'column', label: '专栏文章', count: filled.filter((i) => i.type === 'column').length || 356 },
      { type: 'post', label: '论坛帖子', count: filled.filter((i) => i.type === 'post').length || 298 },
    ],
    categories: [
      { id: 'all', name: '全部分类', count: filled.length || 1234 },
      { id: 'Java', name: 'Java', count: 520 },
      { id: 'Spring', name: 'Spring', count: 368 },
      { id: '后端开发', name: '后端开发', count: 312 },
      { id: '数据库', name: '数据库', count: 208 },
      { id: '微服务', name: '微服务', count: 186 },
      { id: '前端开发', name: '前端开发', count: 96 },
      { id: '人工智能', name: '人工智能', count: 72 },
    ],
  }
  return {
    total: filled.length,
    list: filled,
    aggregations,
    related: relatedFor(keyword),
  }
}
