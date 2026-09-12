<script setup lang="ts">
import type { ColumnCategoryItem } from '@/types/column'

defineProps<{
  items: ColumnCategoryItem[]
  activeId: string
}>()

const emit = defineEmits<{
  select: [string]
}>()
</script>

<template>
  <div class="cats">
    <button
      v-for="item in items"
      :key="item.id"
      type="button"
      class="chip"
      :class="{ on: activeId === item.id }"
      @click="emit('select', item.id)"
    >
      {{ item.name }}
    </button>
  </div>
</template>

<style scoped lang="scss">
.cats {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.chip {
  height: 38px;
  padding: 0 16px;
  border-radius: 12px;
  border: 1px solid #e8eef5;
  background: #fff;
  color: #334155;
  font-size: 13px;
  cursor: pointer;
  &:hover,
  &.on {
    border-color: #1677ff;
    color: #1677ff;
    background: #e8f1ff;
  }
}
</style>
