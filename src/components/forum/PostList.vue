<script setup lang="ts">
import { useRouter } from 'vue-router'
import type { ForumPostItem } from '@/types/forum'

defineProps<{
  items: ForumPostItem[]
  tab: string
}>()

const emit = defineEmits<{
  'update:tab': [string]
}>()

const router = useRouter()
const tabs = [
  { key: 'recommend', label: '推荐' },
  { key: 'latest', label: '最新' },
  { key: 'hot', label: '热门' },
]
</script>

<template>
  <section class="posts">
    <div class="tabs">
      <button
        v-for="t in tabs"
        :key="t.key"
        type="button"
        :class="{ on: tab === t.key }"
        @click="emit('update:tab', t.key)"
      >
        {{ t.label }}
      </button>
    </div>

    <article
      v-for="item in items"
      :key="item.id"
      class="card"
      @click="router.push(`/square/${item.id}`)"
    >
      <div class="who">
        <a-avatar :size="36">{{ item.author.slice(0, 1) }}</a-avatar>
        <div>
          <b>{{ item.author }}</b>
          <em>{{ item.publishedAt }}</em>
        </div>
      </div>
      <h3>{{ item.title }}</h3>
      <p>{{ item.summary }}</p>
      <div class="tags">
        <span v-for="tag in item.tags" :key="tag">{{ tag }}</span>
      </div>
      <div class="stats">
        <span>浏览 {{ item.views }}</span>
        <span>评论 {{ item.comments }}</span>
        <span>点赞 {{ item.likes }}</span>
      </div>
    </article>
  </section>
</template>

<style scoped lang="scss">
.tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 14px;
  button {
    height: 34px;
    padding: 0 14px;
    border: 0;
    border-radius: 10px;
    background: transparent;
    color: #64748b;
    cursor: pointer;
    &.on {
      background: #e8f1ff;
      color: #1677ff;
      font-weight: 600;
    }
  }
}
.card {
  background: #fff;
  border: 1px solid #e8eef5;
  border-radius: 16px;
  padding: 18px 20px;
  margin-bottom: 12px;
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.06);
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
  &:hover {
    transform: translateY(-2px);
    background: #fbfdff;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  }
}
.who {
  display: flex;
  align-items: center;
  gap: 10px;
  b {
    display: block;
    font-size: 14px;
    color: #0f172a;
  }
  em {
    font-style: normal;
    font-size: 12px;
    color: #94a3b8;
  }
}
h3 {
  margin: 12px 0 8px;
  font-size: 16px;
  color: #0f172a;
}
p {
  margin: 0;
  font-size: 13px;
  color: #64748b;
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.tags {
  margin-top: 12px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  span {
    font-size: 12px;
    color: #1677ff;
    background: #e8f1ff;
    border-radius: 6px;
    padding: 2px 8px;
  }
}
.stats {
  margin-top: 12px;
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #94a3b8;
}
</style>
