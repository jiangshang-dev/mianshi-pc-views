<script setup lang="ts">
import { useRouter } from 'vue-router'
import { ReadOutlined } from '@ant-design/icons-vue'
import type { ColumnItem } from '@/types/column'

defineProps<{
  items: ColumnItem[]
  sort: string
}>()

const emit = defineEmits<{
  'update:sort': [string]
}>()

const router = useRouter()
const sorts = [
  { key: '综合', label: '综合排序' },
  { key: '最新', label: '最新发布' },
  { key: '订阅', label: '最多订阅' },
]

function formatViews(n: number) {
  if (n >= 10000) return `${(n / 10000).toFixed(1).replace(/\.0$/, '')}w 阅读`
  return `${n} 阅读`
}
</script>

<template>
  <section class="panel">
    <div class="hd">
      <h2><ReadOutlined /> 全部专栏</h2>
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
        class="row"
        @click="router.push(`/blog/${item.id}`)"
      >
        <div class="cover" :style="{ background: item.cover }">
          {{ item.title.slice(0, 1) }}
        </div>
        <div class="main">
          <h3>{{ item.title }}</h3>
          <p class="desc">作者：{{ item.author }} · {{ item.summary }}</p>
          <div class="stats">{{ item.articleCount }} 篇 · {{ formatViews(item.views) }}</div>
        </div>
      </article>
      <div v-if="!items.length" class="empty">暂无专栏</div>
    </div>
  </section>
</template>

<style scoped lang="scss">
.panel {
  background: #fff;
  border: 1px solid #e8eef5;
  border-radius: 16px;
  overflow: hidden;
}
.hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 18px 22px 12px;
  flex-wrap: wrap;
}
h2 {
  margin: 0;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  color: #0f172a;
  :deep(.anticon) {
    color: #1677ff;
    font-size: 18px;
  }
}
.tabs {
  display: flex;
  gap: 4px;
  button {
    height: 34px;
    padding: 0 12px;
    border: 0;
    border-bottom: 2px solid transparent;
    border-radius: 0;
    background: transparent;
    color: #64748b;
    cursor: pointer;
    font-size: 14px;
    &.on {
      color: #1677ff;
      font-weight: 600;
      border-bottom-color: #1677ff;
    }
  }
}
.list {
  padding: 0 8px 8px;
}
.row {
  display: grid;
  grid-template-columns: 120px 1fr;
  gap: 16px;
  align-items: center;
  padding: 16px 14px;
  border-top: 1px solid #f1f5f9;
  cursor: pointer;
  transition: background 0.15s ease;
  &:hover {
    background: #f8fafc;
    h3 { color: #1677ff; }
  }
}
.cover {
  width: 120px;
  height: 72px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  font-size: 22px;
  font-weight: 700;
  color: #1677ff;
  overflow: hidden;
}
.main { min-width: 0; }
h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 650;
  color: #0f172a;
  line-height: 1.4;
  transition: color 0.15s ease;
}
.desc {
  margin: 6px 0 0;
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
.empty {
  padding: 36px;
  text-align: center;
  color: #94a3b8;
}
@media (max-width: 640px) {
  .row {
    grid-template-columns: 88px 1fr;
    gap: 12px;
  }
  .cover {
    width: 88px;
    height: 56px;
  }
}
</style>
