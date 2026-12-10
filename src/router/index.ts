import { createRouter, createWebHistory } from 'vue-router'
import { getToken } from '@/utils/auth'
import { applySeo } from '@/utils/seo'

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior() {
    return { top: 0 }
  },
  routes: [
    {
      path: '/',
      component: () => import('@/layouts/AppLayout.vue'),
      children: [
        {
          path: '',
          name: 'home',
          component: () => import('@/views/home/HomePage.vue'),
          meta: {
            title: '首页',
            description: '码上 Offer：海量面试题库、技术图书、精选专栏与 AI 模拟面试，助你系统备战、拿下心仪 Offer。',
          },
        },

        {
          path: 'question',
          name: 'question-home',
          component: () => import('@/views/question/QuestionPage.vue'),
          meta: {
            title: '面试题库',
            motto: '分享技能，就是成就自我！',
            description: '按分类刷 Java、前端、数据库、分布式等高频面试题，含参考答案与面试答法。',
          },
        },
        { path: 'question-bank', redirect: '/question' },
        { path: 'bank', redirect: '/question' },
        {
          path: 'bank/:id',
          name: 'question-detail',
          component: () => import('@/views/bank/QuestionDetailPage.vue'),
          meta: { title: '题目详情', description: '查看面试题参考答案、面试答法，并可向 AI 追问。' },
        },
        { path: 'question-bank/:id', redirect: (to) => `/bank/${String(to.params.id)}` },

        {
          path: 'ai-interview',
          name: 'interview',
          component: () => import('@/views/interview/InterviewPage.vue'),
          meta: {
            title: 'AI面试',
            description: 'AI 模拟面试：真实场景提问、思考过程与评估反馈，提升面试表达能力。',
          },
        },
        { path: 'interview', redirect: '/ai-interview' },
        {
          path: 'interview/session',
          name: 'interview-session',
          component: () => import('@/views/interview/InterviewSessionPage.vue'),
          meta: { title: '模拟面试', auth: true, noindex: true },
        },
        { path: 'ai-interview/session', redirect: (to) => ({ path: '/interview/session', query: to.query }) },

        {
          path: 'column',
          name: 'column-home',
          component: () => import('@/views/column/ColumnPage.vue'),
          meta: {
            title: '精选专栏',
            motto: '专注深度内容，让成长看得见！',
            description: '精选技术专栏与深度文章，覆盖面试经验、后端、前端、求职与职场成长。',
          },
        },
        { path: 'columns', redirect: '/column' },
        { path: 'blog', redirect: '/column' },
        {
          path: 'blog/compose',
          name: 'blog-compose',
          component: () => import('@/views/blog/BlogComposePage.vue'),
          meta: { title: '发专栏', auth: true, noindex: true },
        },
        { path: 'columns/compose', redirect: '/blog/compose' },
        {
          path: 'blog/:id',
          name: 'blog-detail',
          component: () => import('@/views/blog/BlogDetailPage.vue'),
          meta: { title: '专栏详情', description: '阅读码上 Offer 精选专栏文章，掌握系统化技术知识。' },
        },
        { path: 'columns/:id', redirect: (to) => `/blog/${String(to.params.id)}` },

        {
          path: 'forum',
          name: 'forum-home',
          component: () => import('@/views/forum/ForumPage.vue'),
          meta: {
            title: '广场论坛',
            motto: '分享技术见解，链接更多优秀的开发者！',
            description: '程序员技术交流广场：经验分享、求职讨论与热门话题。',
          },
        },
        { path: 'square', redirect: '/forum' },
        {
          path: 'square/:id',
          name: 'square-detail',
          component: () => import('@/views/forum/ForumDetailPage.vue'),
          meta: { title: '帖子详情', description: '查看论坛帖子详情与回复讨论。' },
        },
        {
          path: 'forum/publish',
          name: 'forum-publish',
          component: () => import('@/views/forum/ForumPublishPage.vue'),
          meta: { title: '发布帖子', auth: true, noindex: true },
        },
        {
          path: 'video',
          name: 'video-home',
          component: () => import('@/views/video/VideoPage.vue'),
          meta: {
            title: '视频',
            motto: '看视频，学技术，涨经验！',
            description: '程序员技术视频：面试实战、技术分享与 UP 主投稿。',
          },
        },
        {
          path: 'video/upload',
          name: 'video-upload',
          component: () => import('@/views/video/VideoUploadPage.vue'),
          meta: { title: '上传视频', auth: true, noindex: true },
        },
        {
          path: 'video/:id',
          name: 'video-detail',
          component: () => import('@/views/video/VideoDetailPage.vue'),
          meta: { title: '视频详情', description: '观看码上 Offer 技术视频。' },
        },
        {
          path: 'space/member',
          name: 'space-member',
          component: () => import('@/views/space/SpaceMemberPage.vue'),
          meta: { title: '空间会员设置', auth: true, noindex: true },
        },
        {
          path: 'space/member/pay',
          name: 'space-member-pay',
          component: () => import('@/views/space/SpaceMemberPayPage.vue'),
          meta: { title: '开通空间会员', auth: true, noindex: true },
        },
        {
          path: 'space/:id/member',
          name: 'space-member-public',
          component: () => import('@/views/space/SpaceMemberPublicPage.vue'),
          meta: { title: '空间会员' },
        },

        {
          path: 'mall',
          name: 'mall',
          component: () => import('@/views/mall/MallPage.vue'),
          meta: {
            title: '积分商城',
            motto: '积累每一份努力，兑换更好的自己！',
            description: '学习赚积分，兑换会员、图书与周边好物。',
          },
        },
        { path: 'points-mall', redirect: '/mall' },
        {
          path: 'mall/product/:id',
          name: 'mall-product',
          component: () => import('@/views/mall/MallProductPage.vue'),
          meta: { title: '商品详情', description: '积分商城商品详情与兑换说明。' },
        },
        {
          path: 'mall/confirm/:id',
          name: 'mall-confirm',
          component: () => import('@/views/mall/MallConfirmPage.vue'),
          meta: { title: '确认兑换', auth: true, noindex: true },
        },
        {
          path: 'mall/orders',
          name: 'mall-orders',
          component: () => import('@/views/mall/MallOrdersPage.vue'),
          meta: { title: '我的订单', auth: true, noindex: true },
        },
        {
          path: 'mall/orders/:id',
          name: 'mall-order',
          component: () => import('@/views/mall/MallOrderDetailPage.vue'),
          meta: { title: '订单详情', auth: true, noindex: true },
        },
        {
          path: 'mall/address',
          name: 'mall-address',
          component: () => import('@/views/mall/MallAddressPage.vue'),
          meta: { title: '收货地址', auth: true, noindex: true },
        },

        {
          path: 'book',
          name: 'book-home',
          component: () => import('@/views/book/BookPage.vue'),
          meta: {
            title: '技术图书',
            motto: '「好书」，让境界更近一步！',
            description: '精选程序员技术图书在线阅读，系统提升技术能力。',
          },
        },
        { path: 'books', redirect: '/book' },
        {
          path: 'book/:id',
          name: 'book-reader',
          component: () => import('@/views/book/BookReaderPage.vue'),
          meta: {
            title: '阅读',
            motto: '「好书」，让境界更近一步！',
            description: '在线阅读技术图书，支持翻页与进度同步。',
          },
        },

        {
          path: 'profile',
          name: 'profile',
          component: () => import('@/views/user/UserCenterPage.vue'),
          meta: { title: '个人中心', auth: true, noindex: true },
        },
        {
          path: 'profile/wallet',
          name: 'profile-wallet',
          component: () => import('@/views/user/WalletPage.vue'),
          meta: { title: '我的钱包', auth: true, noindex: true },
        },
        {
          path: 'profile/earnings',
          name: 'profile-earnings',
          component: () => import('@/views/user/EarningsPage.vue'),
          meta: { title: '创作收益', auth: true, noindex: true },
        },
        {
          path: 'favorites',
          name: 'favorites',
          component: () => import('@/views/user/FavoritesPage.vue'),
          meta: { title: '我的收藏', auth: true, noindex: true },
        },
        {
          path: 'member',
          name: 'member',
          component: () => import('@/views/member/MemberPage.vue'),
          meta: {
            title: '会员中心',
            description: '开通码上 Offer 会员，解锁题库、图书、专栏与 AI 模拟面试等权益。',
          },
        },
        {
          path: 'member/pay',
          name: 'member-pay',
          component: () => import('@/views/member/MemberPayPage.vue'),
          meta: { title: '支付宝支付', auth: true, noindex: true },
        },
        {
          path: 'search',
          name: 'search',
          component: () => import('@/views/search/SearchPage.vue'),
          meta: { title: '搜索', description: '全站搜索面试题、专栏、图书与论坛内容。' },
        },
        {
          path: 'download',
          name: 'download',
          component: () => import('@/views/download/DownloadPage.vue'),
          meta: {
            title: '下载 App',
            description: '下载码上 Offer 鸿蒙 App，随时刷题、阅读与 AI 面试。',
          },
        },
        {
          path: 'about',
          name: 'about',
          component: () => import('@/views/site/AboutPage.vue'),
          meta: { title: '关于我们', description: '了解码上 Offer：专业的程序员面试学习平台。' },
        },
        {
          path: 'terms',
          name: 'terms',
          component: () => import('@/views/site/TermsPage.vue'),
          meta: { title: '使用协议', description: '码上 Offer 用户使用协议。' },
        },
        {
          path: 'privacy',
          name: 'privacy',
          component: () => import('@/views/site/PrivacyPage.vue'),
          meta: { title: '隐私政策', description: '码上 Offer 隐私政策。' },
        },
        {
          path: 'contact',
          name: 'contact',
          component: () => import('@/views/site/ContactPage.vue'),
          meta: { title: '联系我们', description: '联系码上 Offer 客服与商务合作。' },
        },
      ],
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/auth/LoginPage.vue'),
      meta: { title: '登录', noindex: true },
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('@/views/auth/RegisterPage.vue'),
      meta: { title: '注册', noindex: true },
    },
    {
      path: '/forgot-password',
      name: 'forgot-password',
      component: () => import('@/views/auth/ForgotPasswordPage.vue'),
      meta: { title: '忘记密码', noindex: true },
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

router.beforeEach((to) => {
  applySeo({
    title: (to.meta.title as string) || undefined,
    description: (to.meta.description as string) || undefined,
    path: to.path,
    noindex: Boolean(to.meta.noindex),
  })
  if (to.meta.auth && !getToken()) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }
  return true
})

export default router
