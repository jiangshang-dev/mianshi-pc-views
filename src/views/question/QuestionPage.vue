<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import PageHero from '@/components/common/PageHero.vue'
import SearchBar from '@/components/common/SearchBar.vue'
import QuestionCategory from '@/components/question/QuestionCategory.vue'
import QuestionFilter from '@/components/question/QuestionFilter.vue'
import QuestionList from '@/components/question/QuestionList.vue'
import {
  mockQuestions,
  questionDifficulties,
  questionFilterCategories,
  questionQuickCategories,
  questionSources,
  questionTabCounts,
} from '@/mock/question'

const keyword = ref('')
const activeCat = ref('')
const selectedCategories = ref<string[]>([])
const selectedDifficulties = ref<string[]>([])
const selectedSource = ref('')
const tab = ref('all')
const page = ref(1)
const pageSize = 6

function onSearch(q: string) {
  keyword.value = q
  page.value = 1
}

watch([selectedCategories, selectedDifficulties, selectedSource, tab, activeCat], () => {
  page.value = 1
})

const filtered = computed(() => {
  let list = [...mockQuestions]
  const q = keyword.value.trim().toLowerCase()
  if (q) {
    list = list.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q)),
    )
  }
  if (activeCat.value && activeCat.value !== 'more') {
    list = list.filter((item) => item.categoryIds.includes(activeCat.value))
  }
  if (selectedCategories.value.length) {
    list = list.filter((item) => selectedCategories.value.some((c) => item.categoryIds.includes(c)))
  }
  if (selectedDifficulties.value.length) {
    list = list.filter((item) => selectedDifficulties.value.includes(item.difficulty))
  }
  if (selectedSource.value) {
    list = list.filter((item) => item.source === selectedSource.value)
  }
  if (tab.value === 'frequent') list = list.filter((item) => item.source === 'frequent')
  if (tab.value === 'latest') list = list.filter((item) => item.source === 'latest')
  return list
})

const paged = computed(() => {
  const start = (page.value - 1) * pageSize
  return filtered.value.slice(start, start + pageSize)
})

function onQuickSelect(id: string) {
  activeCat.value = id === activeCat.value ? '' : id
}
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
          <div class="sheet front">
            <span /><span /><span />
          </div>
        </div>
      </template>
    </PageHero>

    <div class="page-wrap body">
      <QuestionCategory
        :items="questionQuickCategories"
        :active-id="activeCat"
        @select="onQuickSelect"
      />

      <div class="layout">
        <QuestionFilter
          v-model:selected-categories="selectedCategories"
          v-model:selected-difficulties="selectedDifficulties"
          v-model:selected-source="selectedSource"
          :categories="questionFilterCategories"
          :difficulties="questionDifficulties"
          :sources="questionSources"
        />
        <QuestionList
          v-model:tab="tab"
          v-model:page="page"
          :items="paged"
          :counts="questionTabCounts"
          :page-size="pageSize"
          :total="filtered.length"
        />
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
    &:nth-child(2) {
      width: 70%;
    }
    &:nth-child(3) {
      width: 45%;
    }
  }
}
@media (max-width: 1000px) {
  .layout {
    grid-template-columns: 1fr;
  }
}
</style>
