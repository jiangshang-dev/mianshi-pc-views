<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import TagPill from '@/components/ui/TagPill.vue'
import { questionApi } from '@/api'
import type { Category, CategoryGroup, QuestionItem } from '@/types/models'

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const groups = ref<CategoryGroup[]>([])
const categories = ref<Category[]>([])
const list = ref<QuestionItem[]>([])
const rootCat = ref<Category | null>(null)
const subId = ref('')
const keyword = ref('')

const view = computed(() => (rootCat.value || keyword.value ? 'list' : 'groups'))
const subs = computed(() => rootCat.value?.children || [])
const activeCatId = computed(() => subId.value || rootCat.value?.id || '')
const pageTitle = computed(() => {
  if (keyword.value) return `搜索：${keyword.value}`
  return rootCat.value?.name || '题库'
})

function groupTitle(g: CategoryGroup) {
  return g.title || g.name || '分类'
}

function findCategory(id: string) {
  for (const g of groups.value) {
    const hit = (g.items || []).find((c) => c.id === id)
    if (hit) return hit
  }
  return categories.value.find((c) => c.id === id) || null
}

async function loadGroups() {
  loading.value = true
  try {
    groups.value = await questionApi.categoryGroups().catch(() => [])
    categories.value = await questionApi.categories().catch(() => [])
    if (!groups.value.length && categories.value.length) {
      groups.value = [{ name: '全部', title: '全部分类', items: categories.value }]
    }
  } finally {
    loading.value = false
  }
}

async function loadQuestions(categoryId: string) {
  if (!categoryId) return
  loading.value = true
  try {
    const raw = await questionApi.list({ categoryId, pageNo: 1, pageSize: 200 })
    list.value = Array.isArray(raw) ? raw : raw.records || []
  } catch {
    list.value = []
  } finally {
    loading.value = false
  }
}

async function openCategory(cat: Category) {
  keyword.value = ''
  rootCat.value = cat
  subId.value = ''
  await router.replace({ path: '/question', query: { categoryId: cat.id } })
  await loadQuestions(cat.id)
}

async function selectSub(id: string) {
  subId.value = id
  const cid = id || rootCat.value?.id
  if (!cid) return
  await router.replace({
    path: '/question',
    query: { categoryId: rootCat.value?.id, ...(id ? { subId: id } : {}) },
  })
  await loadQuestions(cid)
}

async function backToGroups() {
  rootCat.value = null
  subId.value = ''
  keyword.value = ''
  list.value = []
  await router.replace({ path: '/question' })
}

async function doSearch(q: string) {
  const text = q.trim()
  if (!text) return
  keyword.value = text
  rootCat.value = null
  subId.value = ''
  loading.value = true
  try {
    list.value = await questionApi.search(text)
  } catch {
    list.value = []
  } finally {
    loading.value = false
  }
}

function openQ(id: string) {
  router.push(`/bank/${id}`)
}

function diffClass(d?: string) {
  if (!d) return ''
  if (/简|易|初级/.test(d)) return 'easy'
  if (/困|难|高|大厂/.test(d)) return 'hard'
  return 'mid'
}

watch(
  () => route.query.q,
  (q) => {
    if (typeof q === 'string' && q.trim()) void doSearch(q)
  },
)

onMounted(async () => {
  await loadGroups()
  const q = typeof route.query.q === 'string' ? route.query.q : ''
  const skill = typeof route.query.skill === 'string' ? route.query.skill : ''
  const categoryId = typeof route.query.categoryId === 'string' ? route.query.categoryId : ''
  const nextSub = typeof route.query.subId === 'string' ? route.query.subId : ''
  if (q) {
    await doSearch(q)
    return
  }
  if (categoryId) {
    const cat = findCategory(categoryId)
    if (cat) {
      rootCat.value = cat
      subId.value = nextSub
      await loadQuestions(nextSub || cat.id)
    }
    return
  }
  if (skill) {
    const hit =
      findCategory(skill) ||
      categories.value.find((c) => c.name === skill || c.name?.includes(skill)) ||
      groups.value.flatMap((g) => g.items || []).find((c) => c.name === skill || c.name?.includes(skill))
    if (hit) await openCategory(hit)
    else await doSearch(skill)
  }
})
</script>

<template>
  <div class="page-wrap page">
    <a-spin :spinning="loading">
      <template v-if="view === 'groups'">
        <div class="toolbar">
          <h1>题库</h1>
          <span class="hint">按分类刷题，数据与鸿蒙 App 同源</span>
        </div>

        <div v-if="!groups.length" class="empty">暂无分类</div>
        <section v-for="g in groups" :key="g.name || g.title" class="group">
          <h2>{{ groupTitle(g) }}</h2>
          <div class="cats">
            <button
              v-for="cat in (g.items || [])"
              :key="cat.id"
              type="button"
              class="ms-card cat"
              @click="openCategory(cat)"
            >
              <span class="ico">{{ (cat.icon || cat.name || '?').slice(0, 1) }}</span>
              <div>
                <b>{{ cat.name }}</b>
                <em>{{ cat.articleCount ?? 0 }} 题</em>
              </div>
              <i>›</i>
            </button>
          </div>
        </section>
      </template>

      <template v-else>
        <div class="toolbar list-hd">
          <button type="button" class="back" @click="backToGroups">‹ 返回分类</button>
          <h1>{{ pageTitle }}</h1>
        </div>

        <div v-if="subs.length" class="subs">
          <TagPill :active="!subId" @click="selectSub('')">全部</TagPill>
          <TagPill
            v-for="sub in subs"
            :key="sub.id"
            :active="subId === sub.id"
            @click="selectSub(sub.id)"
          >
            {{ sub.name }}
          </TagPill>
        </div>

        <div class="ms-card feed">
          <button
            v-for="item in list"
            :key="item.id"
            type="button"
            class="q"
            @click="openQ(item.id)"
          >
            <div class="main">
              <div class="meta">
                <span v-if="item.hot" class="hot">高频</span>
                <span v-if="item.difficulty" class="diff" :class="diffClass(item.difficulty)">{{ item.difficulty }}</span>
              </div>
              <h3>{{ item.title }}</h3>
              <div class="foot">
                <span v-if="item.categoryName">{{ item.categoryName }}</span>
                <span v-if="item.tags?.length">{{ item.tags.slice(0, 2).join(' · ') }}</span>
              </div>
            </div>
            <i>›</i>
          </button>
          <div v-if="!list.length" class="empty">暂无题目</div>
        </div>
      </template>
    </a-spin>
  </div>
</template>

<style scoped>
.page { padding: 20px 0 40px; }
.toolbar {
  display: flex;
  align-items: baseline;
  gap: 12px;
  margin-bottom: 18px;
  flex-wrap: wrap;
}
.list-hd { align-items: center; gap: 10px; }
h1 { margin: 0; font-size: 24px; font-weight: 700; }
.hint { font-size: 13px; color: var(--text-muted); }
.back {
  border: 0;
  background: none;
  padding: 0;
  cursor: pointer;
  font: inherit;
  color: var(--orange-soft);
  font-weight: 600;
}
.group { margin-bottom: 22px; }
.group h2 {
  margin: 0 0 10px;
  font-size: 15px;
  font-weight: 650;
  color: var(--text-secondary);
}
.cats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}
.cat {
  display: grid;
  grid-template-columns: 42px 1fr auto;
  gap: 12px;
  align-items: center;
  padding: 14px 16px;
  text-align: left;
  cursor: pointer;
  border: 1px solid var(--border-soft);
  width: 100%;
  font: inherit;
  background: #fff;
}
.cat:hover { border-color: #FFD66B; }
.ico {
  width: 42px;
  height: 42px;
  border-radius: 10px;
  background: var(--bg-yellow-light);
  display: grid;
  place-items: center;
  font-weight: 700;
  color: var(--orange-soft);
}
.cat b { display: block; font-size: 15px; font-weight: 650; color: var(--text-main); }
.cat em { display: block; margin-top: 2px; font-style: normal; font-size: 12px; color: var(--text-muted); }
.cat i { font-style: normal; color: var(--text-weak); font-size: 20px; }
.subs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 14px;
}
.feed { overflow: hidden; }
.q {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 18px;
  border: 0;
  border-bottom: 1px solid var(--line);
  background: #fff;
  text-align: left;
  cursor: pointer;
  font: inherit;
}
.q:last-child { border-bottom: 0; }
.q:hover { background: #FFFDF8; }
.main { flex: 1; min-width: 0; }
.meta { display: flex; gap: 6px; margin-bottom: 6px; }
.hot {
  font-size: 11px;
  color: #B45309;
  background: #FEF3C7;
  padding: 1px 6px;
  border-radius: 4px;
}
.diff {
  font-size: 11px;
  padding: 1px 6px;
  border-radius: 4px;
  background: #F3F4F6;
  color: var(--text-muted);
}
.diff.easy { background: #DFF7E8; color: #16A34A; }
.diff.mid { background: #FFF2D8; color: #D97706; }
.diff.hard { background: #FFE4E4; color: #DC2626; }
h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.45;
  color: var(--text-main);
}
.foot {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 6px;
  font-size: 12px;
  color: var(--text-muted);
}
.q > i { font-style: normal; color: var(--text-weak); font-size: 22px; }
.empty {
  padding: 48px 16px;
  text-align: center;
  color: var(--text-muted);
  font-size: 13px;
}
@media (max-width: 900px) {
  .cats { grid-template-columns: 1fr; }
}
</style>
