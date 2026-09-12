<script setup lang="ts">
import type { QuestionCategoryItem } from '@/types/question'

defineProps<{
  items: QuestionCategoryItem[]
  activeId?: string
}>()

const emit = defineEmits<{
  select: [string]
}>()

function formatCount(n: number) {
  if (!n) return '查看全部'
  if (n >= 10000) return `${(n / 10000).toFixed(n % 10000 === 0 ? 0 : 1)}w 道题`
  return `${n} 道题`
}
</script>

<template>
  <div class="cats">
    <button
      v-for="item in items"
      :key="item.id"
      type="button"
      class="cat"
      :class="{ on: activeId === item.id }"
      @click="emit('select', item.id)"
    >
      <span class="ico">{{ item.icon }}</span>
      <span class="meta">
        <b>{{ item.name }}</b>
        <em>{{ formatCount(item.count) }}</em>
      </span>
    </button>
  </div>
</template>

<style scoped lang="scss">
.cats {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 14px;
}
.cat {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border: 1px solid #e8eef5;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.06);
  cursor: pointer;
  text-align: left;
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
  &:hover,
  &.on {
    transform: translateY(-3px);
    border-color: #bfdbfe;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  }
  &.on {
    background: #f0f7ff;
  }
}
.ico {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: #e8f1ff;
  display: grid;
  place-items: center;
  font-size: 18px;
  flex-shrink: 0;
}
.meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  b {
    font-size: 14px;
    color: #0f172a;
  }
  em {
    font-style: normal;
    font-size: 12px;
    color: #64748b;
  }
}
@media (max-width: 1200px) {
  .cats {
    grid-template-columns: repeat(4, 1fr);
  }
}
@media (max-width: 1000px) {
  .cats {
    grid-template-columns: repeat(3, 1fr);
  }
}
@media (max-width: 640px) {
  .cats {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
