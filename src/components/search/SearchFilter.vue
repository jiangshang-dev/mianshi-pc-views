<script setup lang="ts">
import { computed, ref } from 'vue'
import type { SearchAggregations, SearchTimeRange } from '@/types/search'

const props = defineProps<{
  aggregations?: SearchAggregations
  types: string[]
  categories: string[]
  timeRange: SearchTimeRange | string
}>()

const emit = defineEmits<{
  'update:types': [string[]]
  'update:categories': [string[]]
  'update:timeRange': [string]
}>()

const expanded = ref(false)

const typeOptions = computed(() => props.aggregations?.types || [
  { type: 'all', label: '全部类型', count: 0 },
  { type: 'question', label: '面试题', count: 0 },
  { type: 'book', label: '技术图书', count: 0 },
  { type: 'column', label: '专栏文章', count: 0 },
  { type: 'post', label: '论坛帖子', count: 0 },
])

const categoryOptions = computed(() => {
  const list = props.aggregations?.categories || [{ id: 'all', name: '全部分类', count: 0 }]
  return expanded.value ? list : list.slice(0, 8)
})

const times = [
  { id: 'all', label: '全部时间' },
  { id: '1d', label: '最近一天' },
  { id: '7d', label: '最近一周' },
  { id: '30d', label: '最近一月' },
  { id: '365d', label: '最近一年' },
]

function toggleType(type: string) {
  if (type === 'all') {
    emit('update:types', ['all'])
    return
  }
  const set = new Set(props.types.filter((t) => t !== 'all'))
  if (set.has(type)) set.delete(type)
  else set.add(type)
  emit('update:types', set.size ? Array.from(set) : ['all'])
}

function toggleCategory(id: string) {
  if (id === 'all') {
    emit('update:categories', ['all'])
    return
  }
  const set = new Set(props.categories.filter((c) => c !== 'all'))
  if (set.has(id)) set.delete(id)
  else set.add(id)
  emit('update:categories', set.size ? Array.from(set) : ['all'])
}

function checkedType(type: string) {
  if (type === 'all') return props.types.includes('all') || !props.types.length
  return props.types.includes(type)
}

function checkedCategory(id: string) {
  if (id === 'all') return props.categories.includes('all') || !props.categories.length
  return props.categories.includes(id)
}
</script>

<template>
  <aside class="filter card">
    <h3>搜索筛选</h3>

    <div class="block">
      <h4>内容类型</h4>
      <label v-for="item in typeOptions" :key="item.type" class="check">
        <input type="checkbox" :checked="checkedType(item.type)" @change="toggleType(item.type)" />
        <span>{{ item.label }}（{{ item.count }}）</span>
      </label>
    </div>

    <div class="block">
      <h4>技术分类</h4>
      <label v-for="item in categoryOptions" :key="item.id" class="check">
        <input type="checkbox" :checked="checkedCategory(item.id)" @change="toggleCategory(item.id)" />
        <span>{{ item.name }}（{{ item.count }}）</span>
      </label>
      <button
        v-if="(aggregations?.categories?.length || 0) > 8"
        type="button"
        class="more"
        @click="expanded = !expanded"
      >
        {{ expanded ? '收起' : '展开更多' }}
      </button>
    </div>

    <div class="block">
      <h4>时间范围</h4>
      <label v-for="item in times" :key="item.id" class="check">
        <input
          type="radio"
          name="timeRange"
          :checked="timeRange === item.id"
          @change="emit('update:timeRange', item.id)"
        />
        <span>{{ item.label }}</span>
      </label>
    </div>
  </aside>
</template>

<style scoped lang="scss">
.card {
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.05);
  padding: 20px;
}
h3 {
  margin: 0 0 16px;
  font-size: 16px;
  color: #0f172a;
}
.block {
  margin-bottom: 18px;
  &:last-child {
    margin-bottom: 0;
  }
}
h4 {
  margin: 0 0 10px;
  font-size: 13px;
  color: #64748b;
  font-weight: 600;
}
.check {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  color: #0f172a;
  font-size: 13px;
  cursor: pointer;
  input {
    accent-color: #1677ff;
  }
}
.more {
  border: 0;
  background: transparent;
  color: #1677ff;
  cursor: pointer;
  padding: 0;
  font-size: 13px;
}
</style>
