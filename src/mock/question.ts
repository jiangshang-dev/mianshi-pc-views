import type {
  QuestionCategoryItem,
  QuestionFilterOption,
  QuestionItem,
  QuestionTabCount,
} from '@/types/question'

export const questionQuickCategories: QuestionCategoryItem[] = [
  { id: 'java', name: 'Java', count: 12341, icon: '☕' },
  { id: 'backend', name: '后端开发', count: 9862, icon: '🛠️' },
  { id: 'frontend', name: '前端开发', count: 7421, icon: '💻' },
  { id: 'db', name: '数据库', count: 5310, icon: '🗄️' },
  { id: 'ai', name: '人工智能', count: 4620, icon: '🤖' },
  { id: 'spring', name: 'Spring', count: 6201, icon: '🍃' },
  { id: 'system', name: '系统设计', count: 3890, icon: '🏗️' },
  { id: 'distributed', name: '分布式', count: 3156, icon: '🕸️' },
  { id: 'cloud', name: '云原生', count: 2984, icon: '☁️' },
  { id: 'more', name: '更多分类', count: 0, icon: '⋯' },
]

export const questionFilterCategories: QuestionFilterOption[] = [
  { id: 'java', label: 'Java', count: 4230 },
  { id: 'spring', label: 'Spring', count: 2104 },
  { id: 'mysql', label: 'MySQL', count: 1860 },
  { id: 'redis', label: 'Redis', count: 1320 },
  { id: 'jvm', label: 'JVM', count: 980 },
  { id: 'network', label: '计算机网络', count: 760 },
  { id: 'os', label: '操作系统', count: 640 },
  { id: 'algo', label: '数据结构与算法', count: 1540 },
]

export const questionDifficulties: QuestionFilterOption[] = [
  { id: 'easy', label: '简单' },
  { id: 'medium', label: '中等' },
  { id: 'hard', label: '困难' },
]

export const questionSources: QuestionFilterOption[] = [
  { id: 'frequent', label: '高频' },
  { id: 'latest', label: '最新' },
  { id: 'hot', label: '热门' },
]

export const questionTabCounts: QuestionTabCount = {
  all: 12341,
  frequent: 2450,
  latest: 320,
}

export const mockQuestions: QuestionItem[] = [
  {
    id: 'q1',
    title: 'Java 中的 HashMap 底层原理是什么？',
    difficulty: 'medium',
    tags: ['Java', '集合', '高频'],
    views: 12000,
    favorites: 456,
    hot: 98,
    source: 'frequent',
    categoryIds: ['java'],
  },
  {
    id: 'q2',
    title: 'Spring Boot 自动配置的实现原理？',
    difficulty: 'medium',
    tags: ['Spring', 'Boot', '原理'],
    views: 9800,
    favorites: 392,
    hot: 90,
    source: 'hot',
    categoryIds: ['spring', 'java'],
  },
  {
    id: 'q3',
    title: 'MySQL 索引失效的常见场景有哪些？',
    difficulty: 'hard',
    tags: ['MySQL', '索引', '数据库'],
    views: 15200,
    favorites: 610,
    hot: 95,
    source: 'frequent',
    categoryIds: ['mysql', 'db'],
  },
  {
    id: 'q4',
    title: 'Redis 为什么这么快？分别从哪些角度解释？',
    difficulty: 'easy',
    tags: ['Redis', '缓存'],
    views: 8600,
    favorites: 288,
    hot: 82,
    source: 'latest',
    categoryIds: ['redis'],
  },
  {
    id: 'q5',
    title: 'JVM 垃圾回收算法有哪些？各自适用场景？',
    difficulty: 'hard',
    tags: ['JVM', 'GC'],
    views: 11300,
    favorites: 520,
    hot: 93,
    source: 'frequent',
    categoryIds: ['jvm', 'java'],
  },
  {
    id: 'q6',
    title: 'TCP 三次握手与四次挥手分别解决什么问题？',
    difficulty: 'medium',
    tags: ['计算机网络', 'TCP'],
    views: 7600,
    favorites: 240,
    hot: 78,
    source: 'latest',
    categoryIds: ['network'],
  },
  {
    id: 'q7',
    title: '如何设计一个短链系统？',
    difficulty: 'hard',
    tags: ['系统设计', '分布式'],
    views: 6400,
    favorites: 310,
    hot: 88,
    source: 'hot',
    categoryIds: ['system', 'distributed'],
  },
  {
    id: 'q8',
    title: '进程与线程的区别是什么？',
    difficulty: 'easy',
    tags: ['操作系统', '基础'],
    views: 5400,
    favorites: 160,
    hot: 70,
    source: 'latest',
    categoryIds: ['os'],
  },
]
