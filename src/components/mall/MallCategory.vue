<script setup lang="ts">
import type { MallCategoryItem } from '@/types/mall'

defineProps<{
  items: MallCategoryItem[]
  activeId: string
}>()

const emit = defineEmits<{
  select: [string]
}>()
</script>

<template>
  <aside class="cats">
    <h3>商品分类</h3>
    <button
      v-for="item in items"
      :key="item.id"
      type="button"
      class="item"
      :class="{ on: activeId === item.id }"
      @click="emit('select', item.id)"
    >
      <span>{{ item.icon }}</span>
      <em>{{ item.name }}</em>
    </button>
  </aside>
</template>

<style scoped lang="scss">
.cats {
  background: #fff;
  border: 1px solid #e8eef5;
  border-radius: 20px;
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.06);
  padding: 18px 14px;
}
h3 {
  margin: 0 12px 12px;
  font-size: 16px;
  color: #0f172a;
}
.item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  height: 42px;
  padding: 0 12px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: #334155;
  cursor: pointer;
  text-align: left;
  &:hover,
  &.on {
    background: #e8f1ff;
    color: #1677ff;
  }
  em {
    font-style: normal;
    font-size: 13px;
  }
}
</style>
