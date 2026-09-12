<script setup lang="ts">
import { useRouter } from 'vue-router'
import type { ColumnItem } from '@/types/column'

defineProps<{
  items: ColumnItem[]
  sort: string
}>()

const emit = defineEmits<{
  'update:sort': [string]
  subscribe: [string]
}>()

const router = useRouter()
const sorts = [
  { key: '综合', label: '综合排序' },
  { key: '最新', label: '最新发布' },
  { key: '订阅', label: '最多订阅' },
]

function formatViews(n: number) {
  if (n >= 10000) return `${(n / 10000).toFixed(1).replace(/\.0$/, '')}w阅读`
  return `${n}阅读`
}

function onSubscribe(e: Event, item: ColumnItem) {
  e.stopPropagation()
  if (!item.subscribed) emit('subscribe', item.id)
}
</script>

<template>
  <section>
    <div class="hd">
      <h2>全部专栏</h2>
      <div class="tabs">
        <button
          v-for="s in sorts"
          :key="s.key"
          type="button"
          :class="{ on: sort === s.key }"
          @click="emit('update:sort', s.key)"
        >
          {{ s.label }}
        </button>
      </div>
    </div>

    <div class="list">
      <article
        v-for="item in items"
        :key="item.id"
        class="card"
        @click="router.push(`/blog/${item.id}`)"
      >
        <div class="cover" :style="{ background: item.cover }">
          {{ item.title.slice(0, 1) }}
        </div>
        <div class="main">
          <h3>{{ item.title }}</h3>
          <p class="author">作者：{{ item.author }}</p>
          <p class="summary">{{ item.summary }}</p>
          <div class="stats">
            {{ item.articleCount }}篇 · {{ formatViews(item.views) }}
          </div>
        </div>
        <div class="side">
          <div class="price">¥{{ item.price }}</div>
          <button
            type="button"
            class="sub"
            :class="{ done: item.subscribed }"
            @click="onSubscribe($event, item)"
          >
            {{ item.subscribed ? '已订阅' : '订阅' }}
          </button>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped lang="scss">
.hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}
h2 {
  margin: 0;
  font-size: 20px;
  color: #0f172a;
}
.tabs {
  display: flex;
  gap: 8px;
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
.list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.card {
  display: grid;
  grid-template-columns: 88px 1fr auto;
  gap: 18px;
  align-items: center;
  padding: 18px;
  background: #fff;
  border: 1px solid #e8eef5;
  border-radius: 16px;
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.06);
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  }
}
.cover {
  width: 88px;
  height: 88px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  font-size: 28px;
  font-weight: 700;
  color: #1677ff;
}
.main {
  min-width: 0;
}
h3 {
  margin: 0;
  font-size: 16px;
  color: #0f172a;
}
.author {
  margin: 6px 0;
  font-size: 13px;
  color: #64748b;
}
.summary {
  margin: 0;
  font-size: 13px;
  color: #94a3b8;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.stats {
  margin-top: 8px;
  font-size: 12px;
  color: #94a3b8;
}
.side {
  text-align: right;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 10px;
}
.price {
  color: #ff4d4f;
  font-size: 20px;
  font-weight: 700;
}
.sub {
  height: 36px;
  min-width: 88px;
  border: 0;
  border-radius: 10px;
  background: #1677ff;
  color: #fff;
  font-weight: 600;
  cursor: pointer;
  &.done {
    background: #e8eef5;
    color: #64748b;
    cursor: default;
  }
  &:not(.done):hover {
    background: #0f6bef;
  }
}
@media (max-width: 700px) {
  .card {
    grid-template-columns: 72px 1fr;
  }
  .side {
    grid-column: 1 / -1;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
  }
}
</style>
