<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import PageHero from '@/components/common/PageHero.vue'
import SearchBar from '@/components/common/SearchBar.vue'
import QuestionCategory from '@/components/question/QuestionCategory.vue'
import QuestionFilter from '@/components/question/QuestionFilter.vue'
import QuestionList from '@/components/question/QuestionList.vue'
import { questionApi } from '@/api'
import type { Category, QuestionItem as ApiQuestion } from '@/types/models'
import type {
  QuestionCategoryItem,
  QuestionFilterOption,
  QuestionItem,
  QuestionTabCount,
} from '@/types/question'
import { asRecords, asTotal, mapDifficulty } from '@/utils/page'

const keyword = ref('')
const activeCat = ref('')
const selectedCategories = ref<string[]>([])
const selectedDifficulties = ref<string[]>([])
const selectedSource = ref('')
const tab = ref('all')
const page = ref(1)
const pageSize = 10
const loading = ref(false)
const categories = ref<Category[]>([])
const list = ref<QuestionItem[]>([])
const total = ref(0)

const quickCategories = computed<QuestionCategoryItem[]>(() =>
  categories.value.slice(0, 9).map((c) => ({
    id: c.id,
    name: c.name,
    count: c.articleCount || 0,
    icon: '📘',
  })).concat([{ id: 'more', name: '更多分类', count: 0, icon: '⋯' }]),
)

const filterCategories = computed<QuestionFilterOption[]>(() =>
  categories.value.slice(0, 12).map((c) => ({
    id: c.id,
    label: c.name,
    count: c.articleCount,
  })),
)

const difficulties: QuestionFilterOption[] = [
  { id: '简单', label: '简单' },
  { id: '中等', label: '中等' },
  { id: '困难', label: '困难' },
]

const sources: QuestionFilterOption[] = [
  { id: 'frequent', label: '高频' },
  { id: 'latest', label: '最新' },
  { id: 'hot', label: '热门' },
]

const tabCounts = computed<QuestionTabCount>(() => ({
  all: total.value,
  frequent: total.value,
  latest: total.value,
}))

function toUi(item: ApiQuestion): QuestionItem {
  return {
    id: item.id,
    title: item.title,
    difficulty: mapDifficulty(item.difficulty),
    tags: item.tags?.length ? item.tags : [item.categoryName || '面试题'].filter(Boolean),
    views: (item as ApiQuestion & { viewCount?: number }).viewCount || 0,
    favorites: (item as ApiQuestion & { favoriteCount?: number }).favoriteCount || 0,
    hot: item.hot ? 90 : 60,
    source: item.hot ? 'frequent' : 'latest',
    categoryIds: item.categoryId ? [item.categoryId] : [],
  }
}

async function load() {
  loading.value = true
  try {
    if (keyword.value.trim()) {
      const rows = await questionApi.search(keyword.value.trim())
      list.value = (rows || []).map(toUi)
      total.value = list.value.length
      return
    }
    const categoryId =
      selectedCategories.value[0] ||
      (activeCat.value && activeCat.value !== 'more' ? activeCat.value : undefined)
    const difficulty = selectedDifficulties.value[0]
    if (tab.value === 'frequent' || selectedSource.value === 'hot' || selectedSource.value === 'frequent') {
      const rows = await questionApi.hot(50)
      list.value = (rows || []).map(toUi)
      total.value = list.value.length
      return
    }
    const raw = await questionApi.list({
      categoryId,
      difficulty,
      pageNo: page.value,
      pageSize,
    })
    list.value = asRecords(raw).map(toUi)
    total.value = asTotal(raw, list.value.length)
  } catch {
    list.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

function onSearch(q: string) {
  keyword.value = q
  page.value = 1
  void load()
}

function onQuickSelect(id: string) {
  activeCat.value = id === activeCat.value ? '' : id
  page.value = 1
  void load()
}

watch([selectedCategories, selectedDifficulties, selectedSource, tab, page], () => {
  void load()
})

onMounted(async () => {
  categories.value = await questionApi.categories().catch(() => [])
  await load()
})
</script>

<template>
  <div class="question-page">
    <PageHero title="面试题库" subtitle="海量高频面试题，助你高效备战，拿下心仪 Offer">
      <template #search>
        <SearchBar
          v-model="keyword"
          placeholder="搜索面试题，例如：Java、MySQL、Redis、Spring..."
          @search="onSearch"
        />
      </template>
      <template #illustration>
        <div class="illu doc">
          <div class="sheet" />
          <div class="sheet front"><span /><span /><span /></div>
        </div>
      </template>
    </PageHero>

    <div class="page-wrap body">
      <QuestionCategory
        :items="quickCategories"
        :active-id="activeCat"
        @select="onQuickSelect"
      />
      <div class="layout">
        <QuestionFilter
          v-model:selected-categories="selectedCategories"
          v-model:selected-difficulties="selectedDifficulties"
          v-model:selected-source="selectedSource"
          :categories="filterCategories"
          :difficulties="difficulties"
          :sources="sources"
        />
        <div>
          <p v-if="loading" class="loading">加载中...</p>
          <QuestionList
            v-model:tab="tab"
            v-model:page="page"
            :items="list"
            :counts="tabCounts"
            :page-size="pageSize"
            :total="total"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.body {
  padding: 8px 0 40px;
}
.layout {
  margin-top: 28px;
  display: grid;
  grid-template-columns: 260px 1fr;
  gap: 20px;
  align-items: start;
}
.loading {
  margin: 0 0 12px;
  color: #94a3b8;
  font-size: 13px;
}
.illu {
  width: 180px;
  height: 140px;
  position: relative;
}
.doc .sheet {
  position: absolute;
  inset: 20px 30px 10px;
  border-radius: 12px;
  background: #bfdbfe;
  transform: rotate(-8deg);
}
.doc .front {
  background: #fff;
  border: 2px solid #93c5fd;
  transform: rotate(6deg);
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 22px 18px;
  span {
    height: 8px;
    border-radius: 4px;
    background: #dbeafe;
  }
}
@media (max-width: 1000px) {
  .layout {
    grid-template-columns: 1fr;
  }
}
</style>
