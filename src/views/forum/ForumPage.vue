<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { EditOutlined } from '@ant-design/icons-vue'
import PostCard from '@/components/ui/PostCard.vue'
import TagPill from '@/components/ui/TagPill.vue'
import { forumApi } from '@/api'
import { useUserStore } from '@/stores/user'
import { countText, fileUrl, fromNow } from '@/utils/format'
import type { ForumCategory, ForumPost } from '@/types/models'

const router = useRouter()
const userStore = useUserStore()
const cats = ref<ForumCategory[]>([])
const list = ref<ForumPost[]>([])
const loading = ref(false)
const composing = ref(false)
const tab = ref('recommend')
const form = reactive({ categoryId: '', title: '', content: '' })

const tabs = [
  { key: 'recommend', label: '推荐' },
  { key: 'qa', label: '问答' },
  { key: 'interview', label: '面试' },
  { key: 'job', label: '求职' },
  { key: 'checkin', label: '打卡' },
  { key: 'latest', label: '最新' },
  { key: 'hot', label: '热门' },
]
const demoTopics = ['SpringBoot', 'Java', '面试经验', '算法', 'Redis', '前端', 'AI Agent', '简历优化', '秋招', '系统设计']
const demoCheckin = [
  { name: '阿泽', days: 128 },
  { name: '林晓', days: 96 },
  { name: '小满', days: 72 },
]
const demoAuthors = [
  { name: '后端老K', bio: '分享后端面试' },
  { name: '前端小满', bio: 'Vue / 工程化' },
]
const demoJobs = ['内推互助', '简历修改', 'Offer 选择']

function findCat(label: string) {
  return cats.value.find((c) => c.name?.includes(label))
}

async function load(nextTab = tab.value) {
  tab.value = nextTab
  loading.value = true
  try {
    const mapped = tabs.find((t) => t.key === nextTab)
    const byName = mapped && !['recommend', 'latest', 'hot'].includes(nextTab) ? findCat(mapped.label) : undefined
    const page = await forumApi.posts({
      categoryId: byName?.id,
      pageNo: 1,
      pageSize: 20,
      sort: nextTab === 'hot' || nextTab === 'recommend' ? 'hot' : undefined,
    })
    list.value = page.records || []
  } catch {
    list.value = []
  } finally {
    loading.value = false
  }
}

function openCompose() {
  if (!userStore.loggedIn) {
    router.push({ path: '/login', query: { redirect: '/square' } })
    return
  }
  form.categoryId = cats.value[0]?.id || ''
  composing.value = true
}

async function publish() {
  if (!form.categoryId || !form.title.trim() || !form.content.trim()) return message.warning('请填写完整')
  try {
    const post = await forumApi.create({ ...form })
    composing.value = false
    form.title = ''
    form.content = ''
    message.success('发布成功')
    router.push(`/square/${post.id}`)
  } catch (e) {
    message.error((e as Error).message)
  }
}

async function toggle(kind: 'like' | 'favorite', item: ForumPost) {
  if (!userStore.loggedIn) return router.push('/login')
  try {
    const r = kind === 'like' ? await forumApi.like('post', item.id) : await forumApi.favorite(item.id)
    if (kind === 'like') {
      item.liked = r.on
      item.likeCount = r.count
    } else {
      item.favored = r.on
      item.favoriteCount = r.count
    }
  } catch (err) {
    message.error((err as Error).message)
  }
}

async function share(item: ForumPost) {
  const url = `${location.origin}/square/${item.id}`
  try {
    await navigator.clipboard.writeText(url)
    message.success('链接已复制')
  } catch {
    message.info(url)
  }
}

onMounted(async () => {
  cats.value = await forumApi.categories().catch(() => [])
  await load('recommend')
})
</script>

<template>
  <div>
    <div class="page-wrap">
      <div class="toolbar">
        <div class="tabs">
          <TagPill v-for="item in tabs" :key="item.key" :active="tab === item.key" @click="load(item.key)">{{ item.label }}</TagPill>
        </div>
        <button class="btn-primary pub" type="button" @click="openCompose">
          <EditOutlined /> 发布内容
        </button>
      </div>

      <div class="notice">
        <span>社区公告：发帖打卡可获得积分，优质内容将进入推荐。</span>
        <a @click="load('checkin')">查看详情</a>
      </div>

      <div class="layout">
        <div class="feed">
          <a-spin :spinning="loading">
            <PostCard
              v-for="item in list"
              :key="item.id"
              :avatar="fileUrl(item.avatar)"
              :name="item.nickname || '码上用户'"
              :time="fromNow(item.createTime)"
              :category="item.categoryName"
              :title="item.title"
              :summary="item.summary || item.content"
              :cover="fileUrl(item.coverUrl || item.images?.[0])"
              :like="countText(item.likeCount)"
              :comment="countText(item.replyCount)"
              :star="countText(item.favoriteCount)"
              :featured="item.featured"
              :member="item.member"
              @click="router.push(`/square/${item.id}`)"
              @like="toggle('like', item)"
              @star="toggle('favorite', item)"
              @share="share(item)"
            />
            <div v-if="!loading && !list.length" class="empty">暂无帖子，来发布第一条吧</div>
          </a-spin>
        </div>
        <aside>
          <div class="ms-card pane">
            <b>热门话题</b>
            <div v-for="(name, idx) in demoTopics" :key="name" class="topic">
              <i :class="{ top: idx < 3 }">{{ idx + 1 }}</i>
              <span>{{ name }}</span>
            </div>
          </div>
          <div class="ms-card pane">
            <b>今日打卡榜</b>
            <div v-for="item in demoCheckin" :key="item.name" class="rank">
              <a-avatar :size="32">{{ item.name.slice(0, 1) }}</a-avatar>
              <div><b>{{ item.name }}</b><p>连续打卡 {{ item.days }} 天</p></div>
            </div>
          </div>
          <div class="ms-card pane">
            <b>推荐作者</b>
            <div v-for="item in demoAuthors" :key="item.name" class="author">
              <a-avatar :size="36">{{ item.name.slice(0, 1) }}</a-avatar>
              <div><b>{{ item.name }}</b><p>{{ item.bio }}</p></div>
              <button class="btn-primary btn-sm" type="button">+ 关注</button>
            </div>
          </div>
          <div class="ms-card pane">
            <b>求职互助</b>
            <div v-for="item in demoJobs" :key="item" class="job" @click="load('job')">{{ item }}</div>
          </div>
          <div class="ms-card pane">
            <b>社区公告</b>
            <p class="muted">发帖需审核，通过后对所有人可见。</p>
          </div>
        </aside>
      </div>
    </div>

    <a-modal v-model:open="composing" title="发布内容" ok-text="发布" @ok="publish">
      <a-form layout="vertical">
        <a-form-item label="分类">
          <a-select v-model:value="form.categoryId" :options="cats.map((c) => ({ label: c.name, value: c.id }))" />
        </a-form-item>
        <a-form-item label="标题"><a-input v-model:value="form.title" /></a-form-item>
        <a-form-item label="内容"><a-textarea v-model:value="form.content" :rows="6" /></a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<style scoped>
.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin: 16px 0 12px;
}
.tabs { display: flex; flex-wrap: wrap; gap: 10px; }
.tabs :deep(.tag-pill) { height: 40px; padding: 0 18px; }
.pub { height: 40px; padding: 0 18px; flex-shrink: 0; }
.notice {
  height: 40px;
  background: var(--bg-yellow-light);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  margin-bottom: 16px;
  color: var(--text-secondary);
  font-size: 13px;
}
.notice a { color: var(--orange-soft); cursor: pointer; }
.layout { display: grid; grid-template-columns: minmax(0, 1fr) 360px; gap: 16px; align-items: start; }
.feed { display: flex; flex-direction: column; gap: 12px; min-height: 160px; }
.pane { padding: 16px 20px; }
.pane > b { display: block; margin-bottom: 12px; font-size: 16px; }
.topic, .rank, .author, .job {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 0;
  border-bottom: 1px solid var(--line);
}
.topic i { width: 18px; font-style: normal; color: var(--text-weak); font-weight: 700; }
.topic i.top { color: var(--orange); }
.rank p, .author p, .muted { margin: 0; font-size: 12px; color: var(--text-muted); }
.author button { margin-left: auto; height: 28px; }
.job { cursor: pointer; }
@media (max-width: 1100px) {
  .layout { grid-template-columns: 1fr; }
  .toolbar { flex-direction: column; align-items: stretch; }
}
</style>
