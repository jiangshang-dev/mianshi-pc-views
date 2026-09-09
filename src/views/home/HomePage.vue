<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import HeroArt from '@/components/HeroArt.vue'
import FeatureCard from '@/components/ui/FeatureCard.vue'
import TagPill from '@/components/ui/TagPill.vue'
import { blogApi, forumApi, questionApi } from '@/api'
import { countText, fromNow } from '@/utils/format'
import { mockBlogs, mockHomeFeed, mockPosts } from '@/mock/pc'
import type { BlogArticle, Category, ForumPost } from '@/types/models'

const router = useRouter()
const hotTag = ref('全部')
const skills = ref<string[]>([])
const blogs = ref<BlogArticle[]>([])
const posts = ref<ForumPost[]>([])
const feed = ref(mockHomeFeed)
const banks = ref<{ name: string; icon: string; count: string; desc: string; skill: string }[]>([])

const directions = [
  '全部', 'Java', '后端', '前端', 'Python', 'C++', 'Go', 'JavaScript', 'MySQL', 'Redis',
  'SpringBoot', '算法', '数据结构', '计算机网络', '操作系统', '数据库', 'AI Agent', '大模型',
  '微服务', '设计模式', '校招题库', '公司题库', 'HR面试',
]

const entries = [
  { title: '题库刷题', desc: '按岗位与技能系统练习', icon: '📘', to: '/question-bank' },
  { title: 'AI模拟面试', desc: '贴近真实流程的模拟', icon: '🎙️', to: '/ai-interview' },
  { title: '技术专栏', desc: '经验沉淀与系统学习', icon: '✍️', to: '/columns' },
  { title: '交流广场', desc: '问答、打卡与求职互助', icon: '💬', to: '/square' },
  { title: '积分商城', desc: '任务积分兑换好礼', icon: '🎁', to: '/points-mall' },
  { title: '学习路线', desc: '按目标岗位规划路径', icon: '🗺️', to: '/question-bank' },
]

const fallbackBanks = [
  { name: 'Java 面试题', icon: '☕', count: '12.3w 题', desc: '集合、并发、JVM 高频', skill: 'Java' },
  { name: '计算机网络', icon: '🌐', count: '3.1w 题', desc: 'HTTP、TCP、握手原理', skill: '计算机网络' },
  { name: '操作系统', icon: '💻', count: '2.8w 题', desc: '进程、内存、锁与调度', skill: '操作系统' },
  { name: 'MySQL 数据库', icon: '🐬', count: '4.6w 题', desc: '索引、事务、SQL 优化', skill: 'MySQL' },
  { name: 'Redis 缓存', icon: '🟥', count: '2.4w 题', desc: '数据结构与高可用', skill: 'Redis' },
  { name: '算法与数据结构', icon: '🧩', count: '8.9w 题', desc: '高频算法与手撕题', skill: '算法' },
  { name: 'SpringBoot', icon: '🍃', count: '5.2w 题', desc: '自动配置与实战', skill: 'SpringBoot' },
  { name: '前端面试题', icon: '🖥️', count: '6.7w 题', desc: 'Vue、JS 与工程化', skill: '前端' },
]

function goSkill(name: string) {
  hotTag.value = name
  router.push({ path: '/question-bank', query: name === '全部' ? {} : { skill: name } })
}

onMounted(async () => {
  const cats = await questionApi.categories().catch(() => [] as Category[])
  skills.value = cats.slice(0, 16).map((c) => c.name)
  banks.value = cats.slice(0, 8).map((c, i) => ({
    name: c.name,
    icon: fallbackBanks[i]?.icon || '📘',
    count: `${c.articleCount || fallbackBanks[i]?.count || '精选'}`,
    desc: fallbackBanks[i]?.desc || '高频面试题精选',
    skill: c.name,
  }))
  if (!banks.value.length) banks.value = fallbackBanks
  blogs.value = (await blogApi.articles({ categoryId: 'recommend', pageNo: 1, pageSize: 3 }).catch(() => ({ records: [] }))).records || []
  posts.value = (await forumApi.posts({ pageNo: 1, pageSize: 4, sort: 'hot' }).catch(() => ({ records: [] }))).records || []
  if (!blogs.value.length) blogs.value = mockBlogs.slice(0, 3)
  if (!posts.value.length) {
    posts.value = mockPosts
    feed.value = mockHomeFeed
  } else {
    feed.value = posts.value.slice(0, 4).map((p) => ({
      id: p.id,
      tag: p.categoryName || '讨论',
      name: p.nickname || '同学',
      text: p.title || '',
      time: fromNow(p.createTime),
    }))
  }
})
</script>

<template>
  <div>
    <section class="hero-band hero">
      <div class="page-wrap inner">
        <div class="left">
          <h1>程序员面试<span>刷题</span>与<span>成长平台</span></h1>
          <p class="sub">海量题库 · AI模拟面试 · 技术专栏 · 学习路线 · 社区交流</p>
          <div class="ops">
            <button class="btn-primary btn-lg start" type="button" @click="router.push('/question-bank')">开始刷题 →</button>
            <button class="btn-secondary btn-lg start" type="button" @click="router.push('/ai-interview')">体验 AI 面试</button>
          </div>
          <div class="stats">
            <div><b>1000+</b><span>公司真题</span></div>
            <div><b>50万+</b><span>题目数量</span></div>
            <div><b>10万+</b><span>上岸同学</span></div>
          </div>
        </div>
        <HeroArt scene="home" />
      </div>
    </section>

    <div class="page-wrap body">
      <section class="dirs">
        <div class="dir-title">🔥 热门方向</div>
        <div class="dir-tags">
          <TagPill v-for="item in directions" :key="item" :active="hotTag === item" @click="goSkill(item)">{{ item }}</TagPill>
        </div>
      </section>

      <section class="entries">
        <FeatureCard
          v-for="item in entries"
          :key="item.title"
          :icon="item.icon"
          :title="item.title"
          :desc="item.desc"
          @click="router.push(item.to)"
        />
      </section>

      <section class="main">
        <div>
          <div class="sec-hd"><b>热门题库</b><a class="link" @click="router.push('/question-bank')">查看更多 ></a></div>
          <div class="banks">
            <div v-for="item in banks" :key="item.name" class="ms-card clickable bank" @click="goSkill(item.skill)">
              <div class="bico">{{ item.icon }}</div>
              <div>
                <h3>{{ item.name }}</h3>
                <em>{{ item.count }}</em>
                <p>{{ item.desc }}</p>
              </div>
            </div>
          </div>
        </div>
        <aside class="side">
          <div class="ms-card pane">
            <div class="sec-hd"><b>最新动态</b></div>
            <div v-for="item in feed" :key="item.id" class="dyn" @click="router.push(item.id.startsWith('mock-') || item.id.startsWith('d') ? '/square' : `/square/${item.id}`)">
              <em :class="item.tag">{{ item.tag }}</em>
              <span>{{ item.name }} {{ item.text }}</span>
              <i>{{ item.time }}</i>
            </div>
          </div>
          <div class="ms-card pane">
            <div class="sec-hd"><b>热门专栏</b><a class="link" @click="router.push('/columns')">更多 ></a></div>
            <div v-for="item in blogs" :key="item.id" class="col" @click="router.push(item.id.startsWith('mock-') ? '/columns' : `/blog/${item.id}`)">
              <div class="thumb">{{ (item.categoryName || '专栏').slice(0, 2) }}</div>
              <div>
                <b>{{ item.title }}</b>
                <p>阅读 {{ countText(item.viewCount) }}</p>
              </div>
            </div>
          </div>
        </aside>
      </section>
    </div>
  </div>
</template>

<style scoped>
.hero { height: 280px; overflow: hidden; }
.inner {
  height: 280px;
  display: grid;
  grid-template-columns: 52% 48%;
  align-items: center;
}
.left { padding-top: 40px; padding-bottom: 24px; }
h1 {
  margin: 0;
  font-size: 44px;
  font-weight: 700;
  line-height: 1.2;
  color: var(--text-main);
}
h1 span { color: #F59E0B; }
.sub { margin: 10px 0 0; color: var(--text-secondary); font-size: 15px; }
.ops { display: flex; gap: 16px; margin-top: 24px; }
.start { width: 190px; height: 50px; }
.stats { display: flex; gap: 48px; margin-top: 24px; }
.stats b { display: block; font-size: 22px; }
.stats span { font-size: 12px; color: var(--text-muted); }
.body { display: flex; flex-direction: column; gap: 24px; padding: 20px 0 0; }
.dirs {
  min-height: 112px;
  background: var(--bg-yellow-light);
  border-radius: 16px;
  padding: 20px 24px;
  display: flex;
  gap: 16px;
}
.dir-title { width: 150px; font-size: 20px; font-weight: 700; padding-top: 6px; flex-shrink: 0; }
.dir-tags { display: flex; flex-wrap: wrap; gap: 10px 12px; }
.entries { display: grid; grid-template-columns: repeat(6, 1fr); gap: 14px; }
.main { display: grid; grid-template-columns: minmax(0, 7fr) minmax(280px, 3fr); gap: 16px; align-items: start; }
.banks { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
.bank {
  min-height: 112px;
  padding: 16px;
  display: flex;
  gap: 12px;
}
.bico {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  background: var(--bg-yellow-light);
  display: grid;
  place-items: center;
  font-size: 20px;
}
.bank h3 { margin: 0; font-size: 16px; }
.bank em { display: block; font-style: normal; color: var(--orange); font-size: 12px; }
.bank p { margin: 4px 0 0; color: var(--text-muted); font-size: 12px; }
.side { display: flex; flex-direction: column; gap: 16px; }
.pane { padding: 20px; min-height: 150px; }
.dyn, .col {
  display: flex;
  gap: 8px;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid var(--line);
  cursor: pointer;
  font-size: 13px;
}
.dyn em {
  flex-shrink: 0;
  font-style: normal;
  background: #EEF4FF;
  color: #1677FF;
  font-size: 11px;
  padding: 0 6px;
  height: 20px;
  border-radius: 4px;
  display: inline-flex;
  align-items: center;
}
.dyn em.上岸 { background: #DFF7E8; color: #22C55E; }
.dyn em.打卡 { background: #FFF2D8; color: #F59E0B; }
.dyn em.问答 { background: #FFF8E8; color: #FF7A00; }
.dyn span { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dyn i { font-style: normal; color: var(--text-weak); font-size: 12px; }
.col .thumb {
  width: 48px;
  height: 36px;
  border-radius: 6px;
  background: var(--bg-yellow-light);
  color: var(--orange-soft);
  display: grid;
  place-items: center;
  font-size: 11px;
  font-weight: 700;
}
.col b { display: block; font-size: 13px; line-height: 1.3; }
.col p { margin: 2px 0 0; color: var(--text-muted); font-size: 12px; }
@media (max-width: 1200px) {
  .inner, .entries, .main, .banks { grid-template-columns: 1fr 1fr; }
  .hero { height: auto; }
  .inner { height: auto; padding: 24px 0; }
}
@media (max-width: 800px) {
  .entries, .banks, .main { grid-template-columns: 1fr; }
}
</style>
