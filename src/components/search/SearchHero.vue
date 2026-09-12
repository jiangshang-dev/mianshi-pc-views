<script setup lang="ts">
import SearchInput from './SearchInput.vue'
import { HOT_KEYWORDS } from '@/mock/search'

defineProps<{ modelValue: string }>()
const emit = defineEmits<{
  'update:modelValue': [string]
  search: [string]
}>()

function onSearch(q: string) {
  emit('search', q)
}

function pick(tag: string) {
  emit('update:modelValue', tag)
  emit('search', tag)
}
</script>

<template>
  <section class="hero">
    <div class="inner">
      <div class="copy">
        <h1><span>搜索</span>你感兴趣的内容</h1>
        <p>面试题、技术图书、专栏文章、论坛帖子，一搜即达</p>
        <SearchInput
          :model-value="modelValue"
          @update:model-value="emit('update:modelValue', $event)"
          @search="onSearch"
        />
        <div class="hots">
          <span>热门搜索：</span>
          <button v-for="tag in HOT_KEYWORDS" :key="tag" type="button" @click="pick(tag)">{{ tag }}</button>
        </div>
      </div>
      <div class="decor" aria-hidden="true">
        <div class="glass" />
        <div class="card c1">题库</div>
        <div class="card c2">图书</div>
        <div class="card c3">专栏</div>
        <div class="card c4">论坛</div>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
.hero {
  min-height: 220px;
  background: linear-gradient(180deg, #eaf5ff 0%, #f7fbff 100%);
  border-bottom: 1px solid #e8eef5;
}
.inner {
  max-width: 1440px;
  margin: 0 auto;
  padding: 36px 32px 28px;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 280px;
  gap: 24px;
  align-items: center;
}
.copy {
  text-align: center;
}
h1 {
  margin: 0;
  font-size: 36px;
  font-weight: 800;
  color: #0f172a;
  span {
    color: #1677ff;
  }
}
p {
  margin: 10px 0 22px;
  color: #64748b;
  font-size: 16px;
}
.hots {
  margin-top: 16px;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  align-items: center;
  color: #94a3b8;
  font-size: 13px;
  button {
    border: 0;
    background: rgba(255, 255, 255, 0.8);
    color: #64748b;
    border-radius: 999px;
    padding: 4px 12px;
    cursor: pointer;
    &:hover {
      color: #1677ff;
    }
  }
}
.decor {
  position: relative;
  height: 180px;
}
.glass {
  position: absolute;
  right: 40px;
  top: 20px;
  width: 88px;
  height: 88px;
  border-radius: 50%;
  border: 10px solid #1677ff;
  opacity: 0.25;
  &::after {
    content: '';
    position: absolute;
    width: 36px;
    height: 10px;
    background: #1677ff;
    border-radius: 8px;
    right: -28px;
    bottom: -6px;
    transform: rotate(45deg);
  }
}
.card {
  position: absolute;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.08);
  padding: 10px 14px;
  font-size: 13px;
  color: #334155;
  &.c1 {
    left: 20px;
    top: 24px;
  }
  &.c2 {
    right: 10px;
    top: 70px;
  }
  &.c3 {
    left: 50px;
    bottom: 28px;
  }
  &.c4 {
    right: 70px;
    bottom: 18px;
  }
}
@media (max-width: 1000px) {
  .decor {
    display: none;
  }
  .inner {
    grid-template-columns: 1fr;
  }
}
</style>
