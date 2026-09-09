import type { BlogArticle, ForumPost, MallProduct, QuestionItem } from '@/types/models'

export const mockQuestions: QuestionItem[] = [
  { id: 'mock-q-1', title: 'SpringBoot 的自动配置原理是什么？', categoryName: 'SpringBoot', difficulty: '中等' },
  { id: 'mock-q-2', title: 'HashMap 和 ConcurrentHashMap 的区别？', categoryName: 'Java', difficulty: '中等' },
  { id: 'mock-q-3', title: 'Redis 为什么快？常见数据结构有哪些？', categoryName: 'Redis', difficulty: '简单' },
  { id: 'mock-q-4', title: 'MySQL 索引失效的常见场景有哪些？', categoryName: 'MySQL', difficulty: '中等' },
  { id: 'mock-q-5', title: 'TCP 三次握手和四次挥手分别解决什么问题？', categoryName: '计算机网络', difficulty: '中等' },
  { id: 'mock-q-6', title: '如何判断链表是否有环？', categoryName: '算法', difficulty: '简单' },
  { id: 'mock-q-7', title: 'JVM 垃圾回收器如何选择？', categoryName: 'JVM', difficulty: '困难' },
  { id: 'mock-q-8', title: 'Vue 响应式原理是什么？', categoryName: '前端', difficulty: '中等' },
]

export const mockBlogs: BlogArticle[] = [
  {
    id: 'mock-b-1',
    title: 'Java 面试突击：并发与 JVM 高频题',
    summary: '把并发工具、内存模型和垃圾回收串成一条可复述的面试链路。',
    categoryName: '后端',
    authorName: '阿泽',
    publishTime: '2026-09-08',
    viewCount: 12800,
    likeCount: 326,
  },
  {
    id: 'mock-b-2',
    title: 'SpringBoot 自动配置面试怎么答',
    summary: '从 starter、条件注解到自定义 starter，给出可落地的回答框架。',
    categoryName: '后端',
    authorName: '林晓',
    publishTime: '2026-09-07',
    viewCount: 8600,
    likeCount: 214,
  },
  {
    id: 'mock-b-3',
    title: '前端性能优化的 12 个面试切入点',
    summary: '缓存、拆包、渲染链路和真实项目指标怎么讲才有说服力。',
    categoryName: '前端',
    authorName: '小满',
    publishTime: '2026-09-06',
    viewCount: 6400,
    likeCount: 188,
  },
  {
    id: 'mock-b-4',
    title: 'AI Agent 项目如何讲清楚你的贡献',
    summary: '工具调用、记忆、评测和失败兜底，面试官真正想听的是决策。',
    categoryName: 'AI',
    authorName: 'Kira',
    publishTime: '2026-09-05',
    viewCount: 9200,
    likeCount: 241,
  },
]

export const mockPosts: ForumPost[] = [
  {
    id: 'mock-p-1',
    nickname: '阿泽',
    title: '字节后端一面后，我是这样复盘 Redis 题的',
    summary: '缓存穿透、击穿和雪崩别只背定义，把你们系统里的限流和兜底讲清楚。',
    categoryName: '面试',
    createTime: new Date(Date.now() - 3 * 3600_000).toISOString(),
    likeCount: 128,
    replyCount: 36,
    favoriteCount: 22,
    featured: true,
  },
  {
    id: 'mock-p-2',
    nickname: '林晓',
    title: '秋招投递一周，收到 3 个面试邀约的投递表',
    summary: '岗位、JD 关键词和简历项目一一对应，比海投更有效。',
    categoryName: '求职',
    createTime: new Date(Date.now() - 5 * 3600_000).toISOString(),
    likeCount: 86,
    replyCount: 19,
    favoriteCount: 14,
  },
  {
    id: 'mock-p-3',
    nickname: '小满',
    title: '今日打卡：算法 2 题 + 计算机网络 1 篇',
    summary: '坚持比爆发更重要，连续学习会改变面试时的稳定度。',
    categoryName: '打卡',
    createTime: new Date(Date.now() - 8 * 3600_000).toISOString(),
    likeCount: 54,
    replyCount: 11,
    favoriteCount: 9,
  },
  {
    id: 'mock-p-4',
    nickname: '老K',
    title: '有人能讲讲微服务里的分布式事务怎么答吗？',
    summary: '本地消息表、TCC 和 Saga，面试时该怎么选例子？',
    categoryName: '问答',
    createTime: new Date(Date.now() - 26 * 3600_000).toISOString(),
    likeCount: 41,
    replyCount: 23,
    favoriteCount: 7,
  },
]

export const mockProducts: MallProduct[] = [
  { id: 'mock-m-1', name: '码上 Offer 会员月卡', subtitle: '解锁专栏与面试加成', pointsPrice: 1500, memberDays: 30 },
  { id: 'mock-m-2', name: 'AI 模拟面试次数包', subtitle: '更接近真实流程的练习', pointsPrice: 800 },
  { id: 'mock-m-3', name: '大厂面试资料礼包', subtitle: '高频题与答题框架', pointsPrice: 1200, goodsType: 'pan' },
  { id: 'mock-m-4', name: '技术人周边 T 恤', subtitle: 'Better Code Better You', pointsPrice: 2600, goodsType: 'physical' },
  { id: 'mock-m-5', name: '会员季卡', subtitle: '连续学习更划算', pointsPrice: 3800, memberDays: 90 },
  { id: 'mock-m-6', name: '简历优化服务', subtitle: '针对目标岗位改一版', pointsPrice: 2200 },
  { id: 'mock-m-7', name: '算法刷题计划', subtitle: '14 天高频题路径', pointsPrice: 600, goodsType: 'pan' },
  { id: 'mock-m-8', name: '学习马克杯', subtitle: '桌面陪伴型周边', pointsPrice: 1800, goodsType: 'physical' },
]

export const mockHomeFeed = [
  { id: 'd1', tag: '上岸', name: '阿泽', text: '拿到字节后端 Offer', time: '2小时前' },
  { id: 'd2', tag: '讨论', name: '林晓', text: 'Redis 缓存击穿怎么答更完整', time: '3小时前' },
  { id: 'd3', tag: '打卡', name: '小满', text: '连续学习第 12 天', time: '5小时前' },
  { id: 'd4', tag: '问答', name: '老K', text: '微服务事务面试怎么展开', time: '1天前' },
]
