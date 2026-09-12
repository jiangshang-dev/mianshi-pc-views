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
        { path: 'question-bank', name: 'bank', component: () => import('@/views/bank/BankPage.vue'), meta: { title: '题库' } },
        { path: 'bank', redirect: '/question-bank' },
        { path: 'bank/:id', name: 'question', component: () => import('@/views/bank/QuestionDetailPage.vue'), meta: { title: '题目详情' } },
        { path: 'question-bank/:id', redirect: (to) => `/bank/${String(to.params.id)}` },
        { path: 'ai-interview', name: 'interview', component: () => import('@/views/interview/InterviewPage.vue'), meta: { title: 'AI面试' } },
        { path: 'interview', redirect: '/ai-interview' },
        { path: 'interview/session', name: 'interview-session', component: () => import('@/views/interview/InterviewSessionPage.vue'), meta: { title: '模拟面试', auth: true } },
        { path: 'ai-interview/session', redirect: (to) => ({ path: '/interview/session', query: to.query }) },
        { path: 'columns', name: 'blog', component: () => import('@/views/blog/BlogPage.vue'), meta: { title: '专栏' } },
        { path: 'blog', redirect: '/columns' },
        { path: 'blog/compose', name: 'blog-compose', component: () => import('@/views/blog/BlogComposePage.vue'), meta: { title: '发专栏', auth: true } },
        { path: 'columns/compose', redirect: '/blog/compose' },
        { path: 'blog/:id', name: 'blog-detail', component: () => import('@/views/blog/BlogDetailPage.vue'), meta: { title: '专栏详情' } },
        { path: 'columns/:id', redirect: (to) => `/blog/${String(to.params.id)}` },
        { path: 'square', name: 'square', component: () => import('@/views/forum/ForumPage.vue'), meta: { title: '广场' } },
        { path: 'square/:id', name: 'square-detail', component: () => import('@/views/forum/ForumDetailPage.vue'), meta: { title: '帖子详情' } },
        { path: 'points-mall', name: 'mall', component: () => import('@/views/mall/MallPage.vue'), meta: { title: '积分商城' } },
        { path: 'mall', redirect: '/points-mall' },
        { path: 'books', name: 'books', component: () => import('@/views/book/BooksPage.vue'), meta: { title: '技术图书' } },
        { path: 'book/:id', name: 'book-detail', component: () => import('@/views/book/BooksPage.vue'), meta: { title: '图书详情' } },
        { path: 'mall/product/:id', name: 'mall-product', component: () => import('@/views/mall/MallProductPage.vue'), meta: { title: '商品详情' } },
        { path: 'mall/confirm/:id', name: 'mall-confirm', component: () => import('@/views/mall/MallConfirmPage.vue'), meta: { title: '确认兑换', auth: true } },
        { path: 'mall/orders', name: 'mall-orders', component: () => import('@/views/mall/MallOrdersPage.vue'), meta: { title: '我的订单', auth: true } },
        { path: 'mall/orders/:id', name: 'mall-order', component: () => import('@/views/mall/MallOrderDetailPage.vue'), meta: { title: '订单详情', auth: true } },
        { path: 'mall/address', name: 'mall-address', component: () => import('@/views/mall/MallAddressPage.vue'), meta: { title: '收货地址', auth: true } },
        { path: 'profile', name: 'profile', component: () => import('@/views/user/UserCenterPage.vue'), meta: { title: '个人中心', auth: true } },
        { path: 'search', name: 'search', component: () => import('@/views/search/SearchPage.vue'), meta: { title: '搜索' } },
        { path: 'download', name: 'download', component: () => import('@/views/download/DownloadPage.vue'), meta: { title: '下载 App' } },
        { path: 'about', name: 'about', component: () => import('@/views/site/AboutPage.vue'), meta: { title: '关于我们' } },
        { path: 'terms', name: 'terms', component: () => import('@/views/site/TermsPage.vue'), meta: { title: '使用协议' } },
        { path: 'privacy', name: 'privacy', component: () => import('@/views/site/PrivacyPage.vue'), meta: { title: '隐私政策' } },
        { path: 'contact', name: 'contact', component: () => import('@/views/site/ContactPage.vue'), meta: { title: '联系我们' } },
      ],
    },
    { path: '/login', name: 'login', component: () => import('@/views/auth/LoginPage.vue'), meta: { title: '登录' } },
    { path: '/register', name: 'register', component: () => import('@/views/auth/LoginPage.vue'), meta: { title: '注册', mode: 'register' } },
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
