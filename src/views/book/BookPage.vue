<script setup lang="ts">
import { computed, ref } from 'vue'
import PageHero from '@/components/common/PageHero.vue'
import SearchBar from '@/components/common/SearchBar.vue'
import BookCategory from '@/components/book/BookCategory.vue'
import RecommendBooks from '@/components/book/RecommendBooks.vue'
import BookGrid from '@/components/book/BookGrid.vue'
import { bookCategories, mockBooks } from '@/mock/book'

const keyword = ref('')
const activeCat = ref('all')
const sort = ref('recommend')

function onSearch(q: string) {
  keyword.value = q
}

const filtered = computed(() => {
  let list = [...mockBooks]
  const q = keyword.value.trim().toLowerCase()
  if (q) {
    list = list.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q),
    )
  }
  if (activeCat.value !== 'all' && activeCat.value !== 'more') {
    const map: Record<string, string[]> = {
      backend: ['后端开发', 'Java'],
      frontend: ['前端开发'],
      db: ['数据库'],
      arch: ['体系架构'],
      ai: ['人工智能'],
      distributed: ['分布式', '云原生'],
    }
    const names = map[activeCat.value] || []
    list = list.filter((b) => names.includes(b.category))
  }
  if (sort.value === 'latest') list = list.filter((b) => b.isNew).concat(list.filter((b) => !b.isNew))
  if (sort.value === 'hot') list = [...list].sort((a, b) => b.readers - a.readers)
  if (sort.value === 'recommend') list = [...list].sort((a, b) => Number(b.recommended) - Number(a.recommended))
  return list
})

const recommend = computed(() => mockBooks.filter((b) => b.recommended).slice(0, 5))
const latest = computed(() => mockBooks.filter((b) => b.isNew).slice(0, 5))
</script>

<template>
  <div class="book-page">
    <PageHero title="技术图书" subtitle="经典技术书籍，系统化提升你的技术能力">
      <template #search>
        <SearchBar
          v-model="keyword"
          placeholder="搜索书名、作者或关键词..."
          @search="onSearch"
        />
      </template>
      <template #illustration>
        <div class="illu books">
          <span class="b b1" /><span class="b b2" /><span class="b b3" />
        </div>
      </template>
    </PageHero>

    <div class="page-wrap body">
      <BookCategory :items="bookCategories" :active-id="activeCat" @select="activeCat = $event" />
      <div class="block">
        <RecommendBooks title="推荐图书" :items="recommend" more-to="/book" />
      </div>
      <div class="block">
        <RecommendBooks title="最新上架" :items="latest" more-to="/book" />
      </div>
      <div class="block">
        <h2 class="list-title">图书列表</h2>
        <BookGrid v-model:sort="sort" :items="filtered" />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.body {
  padding: 8px 0 40px;
}
.block {
  margin-top: 28px;
}
.list-title {
  margin: 0 0 12px;
  font-size: 20px;
  color: #0f172a;
}
.illu {
  width: 180px;
  height: 140px;
  position: relative;
}
.books .b {
  position: absolute;
  bottom: 18px;
  width: 42px;
  height: 110px;
  border-radius: 6px 8px 4px 4px;
  &.b1 {
    left: 36px;
    background: #60a5fa;
    transform: rotate(-8deg);
  }
  &.b2 {
    left: 72px;
    height: 124px;
    background: #1677ff;
  }
  &.b3 {
    left: 108px;
    background: #93c5fd;
    transform: rotate(8deg);
  }
}
</style>
