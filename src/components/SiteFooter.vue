<script setup lang="ts">
import { GithubOutlined, MobileOutlined } from '@ant-design/icons-vue'

const year = new Date().getFullYear()

const productLinks = [
  { to: '/question-bank', label: '题库' },
  { to: '/ai-interview', label: 'AI 面试' },
  { to: '/columns', label: '专栏' },
  { to: '/square', label: '广场' },
  { to: '/points-mall', label: '积分商城' },
]

const aboutLinks = [
  { to: '/about', label: '关于我们' },
  { to: '/terms', label: '使用协议' },
  { to: '/privacy', label: '隐私政策' },
  { to: '/contact', label: '联系我们' },
]
</script>

<template>
  <footer class="site-footer">
    <div class="page-wrap body">
      <div class="brand-col">
        <div class="brand">
          <span class="logo">&lt;/&gt;</span>
          <div>
            <div class="title"><span>码上</span><em>Offer</em></div>
            <p>让更好的你，拿到更好的 Offer</p>
          </div>
        </div>
        <p class="desc">刷题、AI 面试、专栏与社区一体，PC 与鸿蒙 App 账号互通、学习进度同步。</p>
        <router-link class="app-link" to="/download">
          <MobileOutlined /> 下载鸿蒙 App
        </router-link>
      </div>

      <div class="col">
        <h4>产品</h4>
        <router-link v-for="item in productLinks" :key="item.to" :to="item.to">{{ item.label }}</router-link>
      </div>

      <div class="col">
        <h4>关于</h4>
        <router-link v-for="item in aboutLinks" :key="item.to" :to="item.to">{{ item.label }}</router-link>
      </div>

      <div class="col">
        <h4>链接</h4>
        <a href="https://github.com/jiangshang-dev" target="_blank" rel="noopener noreferrer">GitHub 首页</a>
        <a href="https://alibabap8developer.github.io/myblog/" target="_blank" rel="noopener noreferrer">个人简历网站</a>
        <router-link to="/download">鸿蒙 App 下载</router-link>
      </div>
    </div>

    <div class="page-wrap bottom">
      <span>© {{ year }} 码上 Offer. All rights reserved.</span>
      <a
        class="gh"
        href="https://github.com/jiangshang-dev"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="GitHub"
      >
        <GithubOutlined />
      </a>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  margin-top: 24px;
  background: #fff;
  border-top: 1px solid var(--line);
}
.body {
  display: grid;
  grid-template-columns: 1.4fr 0.7fr 0.7fr 0.9fr;
  gap: 32px;
  padding: 36px 0 28px;
}
.brand {
  display: flex;
  align-items: center;
  gap: 12px;
}
.logo {
  width: 42px;
  height: 42px;
  border-radius: 10px;
  background: var(--primary);
  color: #fff;
  display: grid;
  place-items: center;
  font-size: 14px;
  font-weight: 700;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  flex-shrink: 0;
}
.title { font-size: 18px; font-weight: 700; line-height: 1.2; }
.title span { color: var(--text-main); }
.title em { color: var(--orange-soft); font-style: normal; margin-left: 2px; }
.brand p {
  margin: 2px 0 0;
  font-size: 12px;
  color: var(--text-muted);
}
.desc {
  margin: 14px 0 16px;
  max-width: 360px;
  font-size: 13px;
  line-height: 1.7;
  color: var(--text-secondary);
}
.app-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 36px;
  padding: 0 14px;
  border-radius: 10px;
  background: var(--bg-yellow-light);
  color: var(--text-main);
  font-size: 13px;
  font-weight: 600;
}
.app-link:hover { background: #FFF1C8; }
.col {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 4px;
}
.col h4 {
  margin: 0 0 4px;
  font-size: 14px;
  font-weight: 650;
  color: var(--text-main);
}
.col a {
  font-size: 13px;
  color: var(--text-muted);
  width: fit-content;
}
.col a:hover { color: var(--orange-soft); }
.bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 0 18px;
  border-top: 1px solid var(--line);
  font-size: 12px;
  color: var(--text-weak);
}
.gh {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: #F5F6F8;
  color: var(--text-secondary);
  font-size: 16px;
}
.gh:hover {
  background: var(--bg-yellow-light);
  color: var(--text-main);
}
@media (max-width: 900px) {
  .body { grid-template-columns: 1fr 1fr; gap: 24px; padding-top: 28px; }
  .brand-col { grid-column: 1 / -1; }
}
@media (max-width: 560px) {
  .body { grid-template-columns: 1fr; }
}
</style>
