<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import PageHero from '@/components/common/PageHero.vue'
import SearchBar from '@/components/common/SearchBar.vue'
import BookCategory from '@/components/book/BookCategory.vue'
import RecommendBooks from '@/components/book/RecommendBooks.vue'
import BookGrid from '@/components/book/BookGrid.vue'
import { bookApi } from '@/api'
import type { BookItem as UiBook } from '@/types/book'
import type { BookItem as ApiBook } from '@/types/home'
import { fileUrl } from '@/utils/format'

const keyword = ref('')
const activeCat = ref('all')
const sort = ref('recommend')
const categories = ref<Array<{ id: string; name: string }>>([{ id: 'all', name: '全部图书' }])
const recommend = ref<UiBook[]>([])
const latest = ref<UiBook[]>([])
const list = ref<UiBook[]>([])
const loading = ref(false)

function toUi(b: ApiBook): UiBook {
  return {
    id: b.id,
    title: b.title || '未命名图书',
    author: b.authorName || '码上 Offer',
    cover: b.coverUrl ? `url(${fileUrl(b.coverUrl)}) center/cover` : 'linear-gradient(145deg,#1d4ed8,#60a5fa)',
    category: b.tag || b.categoryName || '技术',
    readers: b.viewCount || 0,
    summary: b.subtitle || '经典技术书籍，系统提升能力',
    recommended: !!b.recommend || !!b.featured,
    isNew: false,
  }
}

async function loadCats() {
  const rows = await bookApi.categories().catch(() => [])
  categories.value = [
    { id: 'all', name: '全部图书' },
    ...rows.map((c) => ({ id: c.id, name: c.name || '分类' })),
  ]
}

async function loadHome() {
  const home = await bookApi.home().catch(() => ({ featured: [], weekly: [], recommend: [] }))
  recommend.value = (home.featured || home.recommend || []).slice(0, 5).map(toUi)
  latest.value = (home.weekly || []).slice(0, 5).map(toUi)
}

async function loadList() {
  loading.value = true
  try {
    const tab =
      sort.value === 'latest' ? 'new' : sort.value === 'hot' ? 'hot' : 'recommend'
    const page = await bookApi.list({
      categoryId: activeCat.value === 'all' ? '' : activeCat.value,
      tab,
      q: keyword.value.trim() || undefined,
      pageNo: 1,
      pageSize: 20,
    })
    list.value = (page.records || []).map(toUi)
    if (!recommend.value.length) recommend.value = list.value.slice(0, 5)
    if (!latest.value.length) latest.value = list.value.slice(0, 5)
  } catch {
    list.value = []
  } finally {
    loading.value = false
  }
}

function onSearch(q: string) {
  keyword.value = q
  void loadList()
}

watch([activeCat, sort], () => {
  void loadList()
})

onMounted(async () => {
  await Promise.all([loadCats(), loadHome()])
  await loadList()
})

const gridItems = computed(() => list.value)
</script>

<template>
  <div class="book-page">
    <PageHero title="技术图书" subtitle="经典技术书籍，系统化提升你的技术能力">
      <template #search>
        <SearchBar v-model="keyword" placeholder="搜索书名、作者或关键词..." @search="onSearch" />
      </template>
      <template #illustration>
        <div class="illu books"><span class="b b1" /><span class="b b2" /><span class="b b3" /></div>
      </template>
    </PageHero>

    <div class="page-wrap body">
      <BookCategory :items="categories" :active-id="activeCat" @select="activeCat = $event" />
<!--      <div class="block">-->
<!--        <RecommendBooks title="推荐图书" :items="recommend" more-to="/book" />-->
<!--      </div>-->
<!--      <div class="block">-->
<!--        <RecommendBooks title="最新上架" :items="latest" more-to="/book" />-->
<!--      </div>-->
      <div class="block">
<!--        <h2 class="list-title">图书列表</h2>-->
        <p v-if="loading" class="tip">加载中...</p>
        <BookGrid v-model:sort="sort" :items="gridItems" />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.body { padding: 8px 0 40px; }
.block { margin-top: 28px; }
.list-title { margin: 0 0 12px; font-size: 20px; color: #0f172a; }
.tip { color: #94a3b8; font-size: 13px; }
.illu { width: 180px; height: 140px; position: relative; }
.books .b {
  position: absolute; bottom: 18px; width: 42px; height: 110px; border-radius: 6px 8px 4px 4px;
  &.b1 { left: 36px; background: #60a5fa; transform: rotate(-8deg); }
  &.b2 { left: 72px; height: 124px; background: #1677ff; }
  &.b3 { left: 108px; background: #93c5fd; transform: rotate(8deg); }
}
</style>
