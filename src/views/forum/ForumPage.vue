<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { useUserStore } from '@/stores/user'
import PageHero from '@/components/common/PageHero.vue'
import SearchBar from '@/components/common/SearchBar.vue'
import ForumCategory from '@/components/forum/ForumCategory.vue'
import PostList from '@/components/forum/PostList.vue'
import HotRanking from '@/components/forum/HotRanking.vue'
import RecommendUsers from '@/components/forum/RecommendUsers.vue'
import { forumApi } from '@/api'
import type { ForumCategory as ApiCat, ForumPost } from '@/types/models'
import type { ForumBoardItem, ForumHotItem, ForumPostItem, ForumUserItem } from '@/types/forum'

const router = useRouter()
const userStore = useUserStore()
const keyword = ref('')
const boardId = ref('all')
const tab = ref('recommend')
const boards = ref<ForumBoardItem[]>([{ id: 'all', name: '全部板块', icon: '🏠' }])
const posts = ref<ForumPostItem[]>([])
const hotList = ref<ForumHotItem[]>([])
const users = ref<ForumUserItem[]>([])
const loading = ref(false)

function toPost(p: ForumPost): ForumPostItem {
  return {
    id: p.id,
    title: p.title || '未命名帖子',
    summary: p.summary || (p.content || '').slice(0, 120),
    author: p.nickname || '匿名用户',
    avatar: p.avatar || '',
    publishedAt: p.createTime || '',
    tags: [p.categoryName || '讨论'].filter(Boolean) as string[],
    views: p.viewCount || 0,
    comments: p.replyCount || 0,
    likes: p.likeCount || 0,
    boardId: p.categoryId || 'all',
    hot: !!p.featured || (p.likeCount || 0) > 20,
  }
}

async function loadBoards() {
  const rows = await forumApi.categories().catch(() => [] as ApiCat[])
  boards.value = [
    { id: 'all', name: '全部板块', icon: '🏠' },
    ...rows.map((c) => ({ id: c.id, name: c.name, icon: c.icon || '💬' })),
  ]
}

async function loadPosts() {
  loading.value = true
  try {
    const sort = tab.value === 'latest' ? 'new' : 'hot'
    const page = await forumApi.posts({
      categoryId: boardId.value === 'all' ? undefined : boardId.value,
      pageNo: 1,
      pageSize: 20,
      sort,
      keyword: keyword.value.trim() || undefined,
    })
    posts.value = (page.records || []).map(toPost)
    hotList.value = posts.value.slice(0, 5).map((p, i) => ({
      id: p.id,
      rank: i + 1,
      title: p.title,
    }))
    const map = new Map<string, ForumUserItem>()
    for (const p of page.records || []) {
      const key = String(p.userId || p.nickname || p.id)
      if (!map.has(key)) {
        map.set(key, {
          id: key,
          nickname: p.nickname || '开发者',
          avatar: p.avatar || '',
          tag: p.categoryName || '社区用户',
          followed: false,
        })
      }
    }
    users.value = Array.from(map.values()).slice(0, 5)
  } catch {
    posts.value = []
    hotList.value = []
    users.value = []
  } finally {
    loading.value = false
  }
}

function onSearch(q: string) {
  keyword.value = q
  void loadPosts()
}

function goPublish() {
  if (!userStore.loggedIn) {
    router.push({ path: '/login', query: { redirect: '/forum/publish' } })
    return
  }
  router.push({
    path: '/forum/publish',
    query: boardId.value !== 'all' ? { categoryId: boardId.value } : undefined,
  })
}

function onFollow(id: string) {
  const u = users.value.find((x) => x.id === id)
  if (u) u.followed = !u.followed
}

watch([boardId, tab], () => void loadPosts())
onMounted(async () => {
  await loadBoards()
  await loadPosts()
})
</script>

<template>
  <div class="forum-page">
    <PageHero title="广场论坛" subtitle="技术交流 · 经验分享 · 共同成长">
      <template #search>
        <div class="search-row">
          <SearchBar
            v-model="keyword"
            placeholder="搜索帖子、话题或用户..."
            width="620px"
            @search="onSearch"
          />
          <button type="button" class="publish" @click="goPublish">发布帖子</button>
        </div>
      </template>
      <template #illustration>
        <div class="illu chat">
          <span class="bubble b1" /><span class="bubble b2" /><span class="bubble b3" />
        </div>
      </template>
    </PageHero>

    <div class="page-wrap body">
      <p v-if="loading" class="tip">加载中...</p>
      <div class="layout">
        <ForumCategory :items="boards" :active-id="boardId" @select="boardId = $event" />
        <PostList v-model:tab="tab" :items="posts" />
        <div class="right">
          <HotRanking :items="hotList" />
          <RecommendUsers :items="users" @follow="onFollow" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.body { padding: 8px 0 40px; }
.tip { color: #94a3b8; font-size: 13px; margin-bottom: 8px; }
.search-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  flex-wrap: wrap;
  width: 100%;
}
.publish {
  width: 120px; height: 44px; border: 0; border-radius: 12px;
  background: #1677ff; color: #fff; font-size: 14px; font-weight: 600; cursor: pointer;
  &:hover { background: #0f6bef; }
}
.layout {
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr) 280px;
  gap: 18px;
  align-items: start;
}
.illu { width: 180px; height: 140px; position: relative; }
.chat .bubble {
  position: absolute; border-radius: 16px; background: #bfdbfe;
  &.b1 { width: 90px; height: 42px; left: 20px; top: 28px; }
  &.b2 { width: 70px; height: 36px; right: 24px; top: 56px; background: #1677ff; }
  &.b3 { width: 54px; height: 28px; left: 48px; bottom: 28px; background: #93c5fd; }
}
@media (max-width: 1200px) {
  .layout { grid-template-columns: 200px minmax(0, 1fr); }
  .right { display: none; }
}
@media (max-width: 1000px) {
  .layout { grid-template-columns: 1fr; }
}
</style>
