<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { FilterOutlined, RightOutlined } from '@ant-design/icons-vue'
import SearchHero from '@/components/search/SearchHero.vue'
import SearchFilter from '@/components/search/SearchFilter.vue'
import SearchResultList from '@/components/search/SearchResultList.vue'
import RelatedSearch from '@/components/search/RelatedSearch.vue'
import HotSearch from '@/components/search/HotSearch.vue'
import SearchEmpty from '@/components/search/SearchEmpty.vue'
import { searchAll } from '@/api/search'
import type { SearchAggregations, SearchResultItem, SearchSort, SearchTimeRange } from '@/types/search'

const route = useRoute()
const router = useRouter()

const keyword = ref('')
const loading = ref(false)
const list = ref<SearchResultItem[]>([])
const total = ref(0)
const aggregations = ref<SearchAggregations>()
const related = ref<string[]>([])
const drawerOpen = ref(false)

const types = ref<string[]>(['all'])
const categories = ref<string[]>(['all'])
const timeRange = ref<SearchTimeRange | string>('all')
const sort = ref<SearchSort>('default')
const page = ref(1)
const pageSize = 10

function parseQuery() {
  keyword.value = String(route.query.q || '')
  const type = String(route.query.type || 'all')
  types.value = type.split(',').filter(Boolean)
  const category = String(route.query.category || 'all')
  categories.value = category.split(',').filter(Boolean)
  timeRange.value = String(route.query.time || 'all')
  const s = String(route.query.sort || 'default')
  sort.value = (['default', 'latest', 'favorite'].includes(s) ? s : 'default') as SearchSort
  page.value = Math.max(1, Number(route.query.page || 1) || 1)
}

function syncQuery(extra?: Record<string, string | number>) {
  const query: Record<string, string> = {
    q: keyword.value.trim(),
  }
  if (!(types.value.length === 1 && types.value[0] === 'all')) {
    query.type = types.value.join(',')
  }
  if (!(categories.value.length === 1 && categories.value[0] === 'all')) {
    query.category = categories.value.join(',')
  }
  if (timeRange.value && timeRange.value !== 'all') query.time = String(timeRange.value)
  if (sort.value !== 'default') query.sort = sort.value
  if (page.value > 1) query.page = String(page.value)
  Object.assign(query, extra || {})
  router.replace({ path: '/search', query })
}

async function load() {
  if (!keyword.value.trim()) {
    list.value = []
    total.value = 0
    return
  }
  loading.value = true
  try {
    const res = await searchAll({
      keyword: keyword.value.trim(),
      types: types.value,
      categories: categories.value,
      timeRange: timeRange.value,
      sort: sort.value,
      page: page.value,
      pageSize,
    })
    list.value = res.list
    total.value = res.total
    aggregations.value = res.aggregations
    related.value = res.related || []
  } finally {
    loading.value = false
  }
}

function runSearch(q: string) {
  keyword.value = q
  page.value = 1
  syncQuery({ q, page: 1 })
}

function onSort(next: SearchSort) {
  sort.value = next
  page.value = 1
  syncQuery({ sort: next, page: 1 })
}

function onTypes(v: string[]) {
  types.value = v
  page.value = 1
  syncQuery({ page: 1 })
  if (drawerOpen.value) drawerOpen.value = false
}

function onCategories(v: string[]) {
  categories.value = v
  page.value = 1
  syncQuery({ page: 1 })
  if (drawerOpen.value) drawerOpen.value = false
}

function onTimeRange(v: string) {
  timeRange.value = v
  page.value = 1
  syncQuery({ page: 1 })
  if (drawerOpen.value) drawerOpen.value = false
}

function onPage(p: number) {
  page.value = p
  syncQuery({ page: p })
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

watch(
  () => route.query,
  () => {
    parseQuery()
    void load()
  },
)

onMounted(() => {
  parseQuery()
  void load()
})
</script>

<template>
  <div class="search-page">
    <SearchHero v-model="keyword" @search="runSearch" />

    <div class="body">
      <button type="button" class="filter-btn" @click="drawerOpen = true">
        <FilterOutlined /> 筛选
      </button>

      <div class="grid">
        <SearchFilter
          class="left"
          :aggregations="aggregations"
          :types="types"
          :categories="categories"
          :time-range="timeRange"
          @update:types="onTypes"
          @update:categories="onCategories"
          @update:time-range="onTimeRange"
        />

        <div class="center">
          <SearchResultList
            :keyword="keyword"
            :total="total"
            :list="list"
            :sort="sort"
            :loading="loading"
            @update:sort="onSort"
          >
            <SearchEmpty v-if="!loading && !list.length" @pick="runSearch" />
            <div v-if="!loading && list.length" class="pager">
              <a-pagination
                :current="page"
                :total="total"
                :page-size="pageSize"
                :show-size-changer="false"
                @change="onPage"
              />
            </div>
          </SearchResultList>
        </div>

        <aside class="right">
          <RelatedSearch :items="related" @pick="runSearch" />
          <HotSearch @pick="runSearch" />
          <router-link class="vip" to="/member">
            <div>
              <strong>成为会员</strong>
              <p>解锁更多优质内容，提升学习效率</p>
            </div>
            <RightOutlined />
          </router-link>
        </aside>
      </div>
    </div>

    <a-drawer v-model:open="drawerOpen" title="搜索筛选" placement="left" :width="300">
      <SearchFilter
        :aggregations="aggregations"
        :types="types"
        :categories="categories"
        :time-range="timeRange"
        @update:types="onTypes"
        @update:categories="onCategories"
        @update:time-range="onTimeRange"
      />
    </a-drawer>
  </div>
</template>

<style scoped lang="scss">
.search-page {
  background: #f5f8fc;
  min-height: 100%;
  padding-bottom: 40px;
}
.body {
  max-width: 1440px;
  margin: 0 auto;
  padding: 20px 32px 0;
}
.grid {
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr) 280px;
  gap: 20px;
  align-items: start;
}
.right {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.vip {
  height: 90px;
  border-radius: 16px;
  padding: 0 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(135deg, #1677ff, #286eff);
  color: #fff;
  text-decoration: none;
  strong {
    display: block;
    font-size: 16px;
  }
  p {
    margin: 4px 0 0;
    font-size: 12px;
    opacity: 0.9;
  }
}
.pager {
  display: flex;
  justify-content: center;
  padding: 20px 0 8px;
  :deep(.ant-pagination-item) {
    border-radius: 8px;
    min-width: 36px;
    height: 36px;
    line-height: 34px;
  }
  :deep(.ant-pagination-item-active) {
    background: #1677ff;
    border-color: #1677ff;
    a {
      color: #fff;
    }
  }
  :deep(.ant-pagination-prev .ant-pagination-item-link),
  :deep(.ant-pagination-next .ant-pagination-item-link) {
    border-radius: 8px;
  }
}
.filter-btn {
  display: none;
  margin-bottom: 12px;
  height: 36px;
  padding: 0 14px;
  border: 1px solid #e8eef5;
  border-radius: 10px;
  background: #fff;
  color: #334155;
  cursor: pointer;
}
@media (max-width: 1200px) {
  .grid {
    grid-template-columns: 220px minmax(0, 1fr);
  }
  .right {
    display: none;
  }
}
@media (max-width: 900px) {
  .body {
    padding: 16px 16px 0;
  }
  .left {
    display: none;
  }
  .grid {
    grid-template-columns: 1fr;
  }
  .filter-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
}
</style>
