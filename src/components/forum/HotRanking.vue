<script setup lang="ts">
import { useRouter } from 'vue-router'
import type { ForumHotItem } from '@/types/forum'

defineProps<{
  items: ForumHotItem[]
}>()

const router = useRouter()
</script>

<template>
  <aside class="hot">
    <h3>今日热榜</h3>
    <button
      v-for="item in items"
      :key="item.id + item.rank"
      type="button"
      class="row"
      @click="router.push(`/square/${item.id}`)"
    >
      <em :class="{ top: item.rank <= 3 }">{{ item.rank }}</em>
      <span>{{ item.title }}</span>
    </button>
  </aside>
</template>

<style scoped lang="scss">
.hot {
  background: #fff;
  border: 1px solid #e8eef5;
  border-radius: 20px;
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.06);
  padding: 18px 16px;
}
h3 {
  margin: 0 0 12px;
  font-size: 16px;
  color: #0f172a;
}
.row {
  width: 100%;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 8px 4px;
  border: 0;
  background: transparent;
  cursor: pointer;
  text-align: left;
  border-radius: 8px;
  &:hover {
    background: #f8fafc;
  }
  em {
    width: 18px;
    font-style: normal;
    font-weight: 700;
    color: #94a3b8;
    flex-shrink: 0;
    &.top {
      color: #1677ff;
    }
  }
  span {
    font-size: 13px;
    color: #334155;
    line-height: 1.45;
  }
}
</style>
