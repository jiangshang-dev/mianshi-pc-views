<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { CrownFilled, MobileOutlined, SearchOutlined } from '@ant-design/icons-vue'
import { useUserStore } from '@/stores/user'
import { fileUrl } from '@/utils/format'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const keyword = ref(typeof route.query.q === 'string' ? route.query.q : '')

const menus = [
  { path: '/', label: '首页' },
  { path: '/question-bank', match: '/question-bank', also: ['/bank'], label: '题库' },
  { path: '/ai-interview', match: '/ai-interview', also: ['/interview'], label: 'AI面试' },
  { path: '/columns', match: '/columns', also: ['/blog'], label: '专栏' },
  { path: '/square', label: '广场' },
  { path: '/points-mall', match: '/points-mall', also: ['/mall'], label: '积分商城' },
]

function active(item: (typeof menus)[number]) {
  if (item.path === '/') return route.path === '/'
  if (route.path === item.path || route.path.startsWith(`${item.path}/`)) return true
  return (item.also || []).some((p) => route.path === p || route.path.startsWith(`${p}/`))
}

function onSearch() {
  const q = keyword.value.trim()
  if (!q) return
  router.push({ path: '/search', query: { q } })
}

function goUser() {
  if (userStore.loggedIn) router.push('/profile')
  else router.push('/login')
}

const placeholder = computed(() => {
  if (route.path.startsWith('/square')) return '搜索帖子、话题、用户...'
  if (route.path.startsWith('/columns') || route.path.startsWith('/blog')) return '搜索专栏、作者...'
  return '搜索题目、公司...'
})
</script>

<template>
  <header class="site-header">
    <div class="page-wrap bar">
      <div class="brand" @click="router.push('/')">
        <span class="logo">&lt;/&gt;</span>
        <div class="names">
          <div class="title"><span>码上</span><em>Offer</em></div>
          <small>让更好的你，拿到更好的 Offer</small>
        </div>
      </div>
      <nav class="nav">
        <router-link
          v-for="item in menus"
          :key="item.path"
          :to="item.path"
          :class="{ on: active(item) }"
        >{{ item.label }}</router-link>
      </nav>
      <div class="search">
        <SearchOutlined class="ico" />
        <input v-model="keyword" :placeholder="placeholder" @keyup.enter="onSearch" />
        <button class="btn-primary btn-sm go" type="button" @click="onSearch">搜索</button>
      </div>
      <button class="download" type="button" @click="router.push('/download')">
        <MobileOutlined />
        <span class="txt">下载 App</span>
      </button>
      <button class="member" type="button" @click="router.push(userStore.loggedIn ? '/profile' : '/login')">
        <CrownFilled />
        <span class="txt">会员中心</span>
      </button>
      <div class="auth">
        <template v-if="userStore.loggedIn">
          <a-avatar :src="fileUrl(userStore.user?.avatar)" :size="32" @click="goUser">
            {{ userStore.displayName.slice(0, 1) }}
          </a-avatar>
        </template>
        <template v-else>
          <button class="login" type="button" @click="router.push('/login')">登录</button>
          <button class="btn-primary btn-md" type="button" @click="router.push('/register')">注册</button>
        </template>
      </div>
    </div>
  </header>
</template>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: 100;
  height: 64px;
  background: #fff;
  border-bottom: 1px solid var(--line);
}
.bar {
  height: 64px;
  display: flex;
  align-items: center;
  gap: 20px;
}
.brand {
  width: 210px;
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  flex-shrink: 0;
}
.logo {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  background: var(--primary);
  color: #fff;
  display: grid;
  place-items: center;
  font-size: 15px;
  font-weight: 700;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}
.names .title { font-size: 18px; font-weight: 700; line-height: 1.1; }
.names span { color: var(--text-main); }
.names em { color: var(--orange-soft); font-style: normal; margin-left: 2px; }
.names small {
  display: block;
  font-size: 11px;
  color: var(--text-muted);
  margin-top: 2px;
  white-space: nowrap;
}
.nav {
  display: flex;
  gap: 32px;
  height: 64px;
  align-items: center;
  flex: 1;
}
.nav a, .nav :deep(a) {
  position: relative;
  height: 64px;
  display: flex;
  align-items: center;
  cursor: pointer;
  color: var(--text-main);
  font-size: 15px;
  font-weight: 500;
}
.nav a:hover { color: var(--orange-soft); }
.nav a.on { color: var(--orange-soft); }
.nav a.on::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 0;
  width: 32px;
  height: 3px;
  margin-left: -16px;
  background: var(--primary);
  border-radius: 2px;
}
.search {
  width: 310px;
  height: 40px;
  border: 1px solid #E7EAF0;
  border-radius: 10px;
  background: #fff;
  display: flex;
  align-items: center;
  padding: 0 6px 0 12px;
  gap: 8px;
  flex-shrink: 0;
}
.search .ico { color: var(--text-weak); }
.search input {
  flex: 1;
  border: 0;
  outline: none;
  background: transparent;
  font-size: 13px;
  color: var(--text-main);
}
.search .go { width: 64px; height: 32px; padding: 0; }
.download,
.member {
  height: 40px;
  padding: 0 14px;
  border: 0;
  border-radius: 10px;
  color: var(--text-main);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  flex-shrink: 0;
  font-weight: 600;
}
.download {
  background: #fff;
  border: 1px solid #E7EAF0;
}
.download:hover {
  border-color: #FFD66B;
  background: var(--bg-yellow-softer);
}
.member { background: var(--bg-yellow-light); }
.member:hover { background: #FFF1C8; }
.auth { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
.login {
  border: 0;
  background: transparent;
  color: var(--text-main);
  cursor: pointer;
  font-size: 14px;
  height: 40px;
}
.login:hover { color: var(--orange-soft); }
@media (max-width: 1280px) {
  .names small, .search { display: none; }
  .brand { width: auto; }
  .nav { gap: 18px; }
}
@media (max-width: 1100px) {
  .download .txt, .member .txt { display: none; }
  .download, .member { width: 40px; padding: 0; justify-content: center; }
}
</style>
