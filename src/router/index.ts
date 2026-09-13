import { createRouter, createWebHistory } from 'vue-router'
import { getToken } from '@/utils/auth'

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
        { path: '', name: 'home', component: () => import('@/views/home/HomePage.vue'), meta: { title: '首页' } },

        { path: 'question', name: 'question-home', component: () => import('@/views/question/QuestionPage.vue'), meta: { title: '面试题库', motto: '分享技能，就是成就自我！' } },
        { path: 'question-bank', redirect: '/question' },
        { path: 'bank', redirect: '/question' },
        { path: 'bank/:id', name: 'question-detail', component: () => import('@/views/bank/QuestionDetailPage.vue'), meta: { title: '题目详情' } },
        { path: 'question-bank/:id', redirect: (to) => `/bank/${String(to.params.id)}` },

        { path: 'ai-interview', name: 'interview', component: () => import('@/views/interview/InterviewPage.vue'), meta: { title: 'AI面试' } },
        { path: 'interview', redirect: '/ai-interview' },
        { path: 'interview/session', name: 'interview-session', component: () => import('@/views/interview/InterviewSessionPage.vue'), meta: { title: '模拟面试', auth: true } },
        { path: 'ai-interview/session', redirect: (to) => ({ path: '/interview/session', query: to.query }) },

        { path: 'column', name: 'column-home', component: () => import('@/views/column/ColumnPage.vue'), meta: { title: '精选专栏', motto: '专注深度内容，让成长看得见！' } },
        { path: 'columns', redirect: '/column' },
        { path: 'blog', redirect: '/column' },
        { path: 'blog/compose', name: 'blog-compose', component: () => import('@/views/blog/BlogComposePage.vue'), meta: { title: '发专栏', auth: true } },
        { path: 'columns/compose', redirect: '/blog/compose' },
        { path: 'blog/:id', name: 'blog-detail', component: () => import('@/views/blog/BlogDetailPage.vue'), meta: { title: '专栏详情' } },
        { path: 'columns/:id', redirect: (to) => `/blog/${String(to.params.id)}` },

        { path: 'forum', name: 'forum-home', component: () => import('@/views/forum/ForumPage.vue'), meta: { title: '广场论坛', motto: '分享技术见解，链接更多优秀的开发者！' } },
        { path: 'square', redirect: '/forum' },
        { path: 'square/:id', name: 'square-detail', component: () => import('@/views/forum/ForumDetailPage.vue'), meta: { title: '帖子详情' } },

        { path: 'mall', name: 'mall', component: () => import('@/views/mall/MallPage.vue'), meta: { title: '积分商城', motto: '积累每一份努力，兑换更好的自己！' } },
        { path: 'points-mall', redirect: '/mall' },
        { path: 'mall/product/:id', name: 'mall-product', component: () => import('@/views/mall/MallProductPage.vue'), meta: { title: '商品详情' } },
        { path: 'mall/confirm/:id', name: 'mall-confirm', component: () => import('@/views/mall/MallConfirmPage.vue'), meta: { title: '确认兑换', auth: true } },
        { path: 'mall/orders', name: 'mall-orders', component: () => import('@/views/mall/MallOrdersPage.vue'), meta: { title: '我的订单', auth: true } },
        { path: 'mall/orders/:id', name: 'mall-order', component: () => import('@/views/mall/MallOrderDetailPage.vue'), meta: { title: '订单详情', auth: true } },
        { path: 'mall/address', name: 'mall-address', component: () => import('@/views/mall/MallAddressPage.vue'), meta: { title: '收货地址', auth: true } },

        { path: 'book', name: 'book-home', component: () => import('@/views/book/BookPage.vue'), meta: { title: '技术图书', motto: '「好书」，让境界更近一步！' } },
        { path: 'books', redirect: '/book' },
        { path: 'book/:id', name: 'book-reader', component: () => import('@/views/book/BookReaderPage.vue'), meta: { title: '阅读', motto: '「好书」，让境界更近一步！' } },

        { path: 'profile', name: 'profile', component: () => import('@/views/user/UserCenterPage.vue'), meta: { title: '个人中心', auth: true } },
        { path: 'favorites', name: 'favorites', component: () => import('@/views/user/FavoritesPage.vue'), meta: { title: '我的收藏', auth: true } },
        { path: 'member', name: 'member', component: () => import('@/views/member/MemberPage.vue'), meta: { title: '会员中心', auth: true } },
        { path: 'member/pay', name: 'member-pay', component: () => import('@/views/member/MemberPayPage.vue'), meta: { title: '支付宝支付', auth: true } },
        { path: 'search', name: 'search', component: () => import('@/views/search/SearchPage.vue'), meta: { title: '搜索' } },
        { path: 'download', name: 'download', component: () => import('@/views/download/DownloadPage.vue'), meta: { title: '下载 App' } },
        { path: 'about', name: 'about', component: () => import('@/views/site/AboutPage.vue'), meta: { title: '关于我们' } },
        { path: 'terms', name: 'terms', component: () => import('@/views/site/TermsPage.vue'), meta: { title: '使用协议' } },
        { path: 'privacy', name: 'privacy', component: () => import('@/views/site/PrivacyPage.vue'), meta: { title: '隐私政策' } },
        { path: 'contact', name: 'contact', component: () => import('@/views/site/ContactPage.vue'), meta: { title: '联系我们' } },
      ],
    },
    { path: '/login', name: 'login', component: () => import('@/views/auth/LoginPage.vue'), meta: { title: '登录' } },
    { path: '/register', name: 'register', component: () => import('@/views/auth/RegisterPage.vue'), meta: { title: '注册' } },
    { path: '/forgot-password', name: 'forgot-password', component: () => import('@/views/auth/ForgotPasswordPage.vue'), meta: { title: '忘记密码' } },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

router.beforeEach((to) => {
  document.title = `${(to.meta.title as string) || '码上 Offer'} · 码上 Offer`
  if (to.meta.auth && !getToken()) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }
  return true
})

export default router
