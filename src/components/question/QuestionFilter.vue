<script setup lang="ts">
import type { QuestionFilterOption } from '@/types/question'

defineProps<{
  categories: QuestionFilterOption[]
  difficulties: QuestionFilterOption[]
  sources: QuestionFilterOption[]
  selectedCategories: string[]
  selectedDifficulties: string[]
  selectedSource: string
}>()

const emit = defineEmits<{
  'update:selectedCategories': [string[]]
  'update:selectedDifficulties': [string[]]
  'update:selectedSource': [string]
}>()

function toggle(list: string[], id: string, update: (next: string[]) => void) {
  update(list.includes(id) ? list.filter((x) => x !== id) : [...list, id])
}
</script>

<template>
  <aside class="filter">
    <h3>题目筛选</h3>

    <div class="group">
      <h4>分类</h4>
      <label v-for="item in categories" :key="item.id" class="row">
        <input
          type="checkbox"
          :checked="selectedCategories.includes(item.id)"
          @change="toggle(selectedCategories, item.id, (n) => emit('update:selectedCategories', n))"
        />
        <span>{{ item.label }}</span>
        <em v-if="item.count != null">{{ item.count }}</em>
      </label>
    </div>

    <div class="group">
      <h4>难度</h4>
      <label v-for="item in difficulties" :key="item.id" class="row">
        <input
          type="checkbox"
          :checked="selectedDifficulties.includes(item.id)"
          @change="toggle(selectedDifficulties, item.id, (n) => emit('update:selectedDifficulties', n))"
        />
        <span>{{ item.label }}</span>
      </label>
    </div>

    <div class="group">
      <h4>题目来源</h4>
      <label v-for="item in sources" :key="item.id" class="row">
        <input
          type="radio"
          name="q-source"
          :checked="selectedSource === item.id"
          @change="emit('update:selectedSource', item.id)"
        />
        <span>{{ item.label }}</span>
      </label>
      <label class="row">
        <input
          type="radio"
          name="q-source"
          :checked="selectedSource === ''"
          @change="emit('update:selectedSource', '')"
        />
        <span>不限</span>
      </label>
    </div>
  </aside>
</template>

<style scoped lang="scss">
.filter {
  background: #fff;
  border: 1px solid #e8eef5;
  border-radius: 20px;
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.06);
  padding: 20px 18px;
}
h3 {
  margin: 0 0 16px;
  font-size: 16px;
  color: #0f172a;
}
.group {
  & + .group {
    margin-top: 18px;
    padding-top: 16px;
    border-top: 1px solid #eef2f7;
  }
}
h4 {
  margin: 0 0 10px;
  font-size: 13px;
  color: #64748b;
  font-weight: 600;
}
.row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 4px;
  cursor: pointer;
  font-size: 13px;
  color: #0f172a;
  border-radius: 8px;
  &:hover {
    background: #f8fafc;
  }
  span {
    flex: 1;
  }
  em {
    font-style: normal;
    color: #94a3b8;
    font-size: 12px;
  }
  input {
    accent-color: #1677ff;
  }
}
</style>
