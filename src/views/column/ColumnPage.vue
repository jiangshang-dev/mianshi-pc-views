<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import PageHero from '@/components/common/PageHero.vue'
import SearchBar from '@/components/common/SearchBar.vue'
import ColumnCategory from '@/components/column/ColumnCategory.vue'
import FeaturedColumns from '@/components/column/FeaturedColumns.vue'
import ColumnList from '@/components/column/ColumnList.vue'
import { blogApi } from '@/api'
import type { BlogArticle, BlogCategory } from '@/types/models'
import type { ColumnItem } from '@/types/column'
import { fileUrl } from '@/utils/format'
import { message } from 'ant-design-vue'
import { getToken } from '@/utils/auth'

const router = useRouter()
const keyword = ref('')
const activeCat = ref('recommend')
const sort = ref('综合')
const categories = ref<Array<{ id: string; name: string }>>([{ id: 'recommend', name: '推荐专栏' }])
const columns = ref<ColumnItem[]>([])
const loading = ref(false)

const tones: Array<'orange' | 'green' | 'blue' | 'purple'> = ['orange', 'green', 'blue', 'purple']

function toUi(a: BlogArticle, index: number): ColumnItem {
  return {
    id: a.id,
    title: a.title,
    author: a.authorName || '码上作者',
    cover: a.coverUrl
      ? `url(${fileUrl(a.coverUrl)}) center/cover`
      : 'linear-gradient(135deg,#eff6ff,#dbeafe)',
    summary: a.summary || '优质技术内容，助你系统成长',
    articleCount: 1,
    views: a.viewCount || 0,
    price: a.vipOnly ? 99 : 0,
    subscribed: !!a.favored,
    featured: !!a.recommend || index < 2,
    tone: tones[index % tones.length],
    categoryId: a.categoryId || 'recommend',
    publishedAt: a.publishTime || '',
    subscribers: a.favoriteCount || a.likeCount || 0,
  }
}

async function loadCats() {
  const rows = await blogApi.categories().catch(() => [] as BlogCategory[])
  categories.value = [
    { id: 'recommend', name: '推荐专栏' },
    ...rows.map((c) => ({ id: c.id, name: c.name })),
  ]
}

async function load() {
  loading.value = true
  try {
    const page = await blogApi.articles({
      categoryId: activeCat.value === 'recommend' ? undefined : activeCat.value,
      q: keyword.value.trim() || undefined,
      pageNo: 1,
      pageSize: 20,
    })
    let rows = (page.records || []).map(toUi)
    if (sort.value === '最新') {
      rows = [...rows].sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''))
    } else if (sort.value === '订阅') {
      rows = [...rows].sort((a, b) => b.subscribers - a.subscribers)
    } else {
      rows = [...rows].sort((a, b) => b.views - a.views)
    }
    columns.value = rows
  } catch {
    columns.value = []
  } finally {
    loading.value = false
  }
}

function onSearch(q: string) {
  keyword.value = q
  void load()
}

function goPublish() {
  if (!getToken()) {
    router.push({ path: '/login', query: { redirect: '/blog/compose' } })
    return
  }
  router.push('/blog/compose')
}

async function onSubscribe(id: string) {
  try {
    await blogApi.favorite(id)
    const item = columns.value.find((c) => c.id === id)
    if (item) item.subscribed = true
    message.success('已订阅')
  } catch (e) {
    message.error((e as Error).message || '订阅失败，请先登录')
  }
}

const featured = computed(() => columns.value.filter((c) => c.featured).slice(0, 2))

watch([activeCat, sort], () => void load())
onMounted(async () => {
  await loadCats()
  await load()
})
</script>

<template>
  <div class="column-page">
    <PageHero title="精选专栏" subtitle="优质技术文章，深度内容，助你构建系统化知识体系">
      <template #search>
        <div class="search-row">
          <SearchBar
            v-model="keyword"
            placeholder="搜索专栏、作者或关键词..."
            width="620px"
            @search="onSearch"
          />
          <button type="button" class="publish" @click="goPublish">发布专栏</button>
        </div>
      </template>
      <template #illustration>
        <div class="illu note"><div class="pad"><span /><span /><span /></div><div class="pen" /></div>
      </template>
    </PageHero>

    <div class="page-wrap body">
      <ColumnCategory :items="categories" :active-id="activeCat" @select="activeCat = $event" />
      <div class="block">
        <FeaturedColumns :items="featured" />
      </div>
      <div class="block">
        <p v-if="loading" class="tip">加载中...</p>
        <ColumnList v-model:sort="sort" :items="columns" @subscribe="onSubscribe" />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.body { padding: 8px 0 40px; }
.block { margin-top: 28px; }
.tip { color: #94a3b8; font-size: 13px; }
.search-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  width: 100%;
  flex-wrap: wrap;
}
.publish {
  height: 56px;
  padding: 0 22px;
  border: 0;
  border-radius: 16px;
  background: #1677ff;
  color: #fff;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 8px 28px rgba(22, 119, 255, 0.28);
  white-space: nowrap;
  &:hover {
    background: #0f6bef;
  }
}
.illu { width: 180px; height: 140px; position: relative; }
.note .pad {
  position: absolute; right: 40px; top: 18px; width: 110px; height: 100px;
  border-radius: 12px; background: #fff; border: 2px solid #93c5fd; padding: 18px 14px;
  display: flex; flex-direction: column; gap: 10px;
  span { height: 8px; border-radius: 4px; background: #dbeafe; }
}
.note .pen {
  position: absolute; right: 18px; bottom: 24px; width: 12px; height: 70px;
  border-radius: 6px; background: linear-gradient(180deg, #1677ff, #60a5fa); transform: rotate(28deg);
}
</style>
