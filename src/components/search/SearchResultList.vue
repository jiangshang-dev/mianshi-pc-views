<script setup lang="ts">
import SearchResultItem from './SearchResultItem.vue'
import type { SearchResultItem as Item, SearchSort } from '@/types/search'

defineProps<{
  keyword: string
  total: number
  list: Item[]
  sort: SearchSort
  loading: boolean
}>()

const emit = defineEmits<{ 'update:sort': [SearchSort] }>()

const sorts: Array<{ id: SearchSort; label: string }> = [
  { id: 'default', label: '综合排序' },
  { id: 'latest', label: '最新发布' },
  { id: 'favorite', label: '最多收藏' },
]
</script>

<template>
  <section class="results card">
    <header class="head">
      <p>
        找到 <b>{{ total.toLocaleString() }}</b> 条与 “<b>{{ keyword }}</b>” 相关的结果
      </p>
      <div class="sorts">
        <button
          v-for="s in sorts"
          :key="s.id"
          type="button"
          :class="{ active: sort === s.id }"
          @click="emit('update:sort', s.id)"
        >
          {{ s.label }}
        </button>
      </div>
    </header>

    <div v-if="loading" class="skeleton">
      <div v-for="i in 5" :key="i" class="sk" />
    </div>

    <template v-else>
      <SearchResultItem v-for="item in list" :key="`${item.type}-${item.id}`" :item="item" :keyword="keyword" />
      <slot />
    </template>
  </section>
</template>

<style scoped lang="scss">
.card {
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.05);
  padding: 8px 24px 20px;
}
.head {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
  padding: 16px 0 8px;
  border-bottom: 1px solid #eef2f7;
  p {
    margin: 0;
    color: #64748b;
    font-size: 14px;
    b {
      color: #0f172a;
    }
  }
}
.sorts {
  display: flex;
  gap: 16px;
  flex-shrink: 0;
  button {
    border: 0;
    background: transparent;
    color: #64748b;
    cursor: pointer;
    padding: 0 0 8px;
    position: relative;
    &.active {
      color: #1677ff;
      font-weight: 600;
      &::after {
        content: '';
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        height: 2px;
        background: #1677ff;
        border-radius: 2px;
      }
    }
  }
}
.skeleton {
  padding: 12px 0;
}
.sk {
  height: 88px;
  margin-bottom: 12px;
  border-radius: 12px;
  background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 37%, #f1f5f9 63%);
  background-size: 400% 100%;
  animation: shine 1.2s ease infinite;
}
@keyframes shine {
  0% {
    background-position: 100% 0;
  }
  100% {
    background-position: 0 0;
  }
}
@media (max-width: 900px) {
  .head {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
