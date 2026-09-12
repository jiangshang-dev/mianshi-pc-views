<script setup lang="ts">
import { useRouter } from 'vue-router'
import type { QuestionItem, QuestionTabCount } from '@/types/question'

const props = defineProps<{
  items: QuestionItem[]
  tab: string
  counts: QuestionTabCount
  page: number
  pageSize: number
  total: number
}>()

const emit = defineEmits<{
  'update:tab': [string]
  'update:page': [number]
}>()

const router = useRouter()

const tabs = [
  { key: 'all', label: '全部' },
  { key: 'frequent', label: '高频' },
  { key: 'latest', label: '最新' },
]

const difficultyMap: Record<string, { text: string; cls: string }> = {
  easy: { text: '简单', cls: 'easy' },
  medium: { text: '中等', cls: 'medium' },
  hard: { text: '困难', cls: 'hard' },
}

function formatNum(n: number) {
  if (n >= 10000) return `${(n / 10000).toFixed(1).replace(/\.0$/, '')}w`
  return String(n)
}

function tabCount(key: string) {
  if (key === 'all') return props.counts.all
  if (key === 'frequent') return props.counts.frequent
  return props.counts.latest
}

const pageCount = () => Math.max(1, Math.ceil(props.total / props.pageSize))
</script>

<template>
  <div class="list-wrap">
    <div class="tabs">
      <button
        v-for="t in tabs"
        :key="t.key"
        type="button"
        :class="{ on: tab === t.key }"
        @click="emit('update:tab', t.key); emit('update:page', 1)"
      >
        {{ t.label }}（{{ tabCount(t.key) }}）
      </button>
    </div>

    <div class="list">
      <article v-for="item in items" :key="item.id" class="card">
        <div class="main">
          <span class="diff" :class="difficultyMap[item.difficulty].cls">
            {{ difficultyMap[item.difficulty].text }}
          </span>
          <h3>{{ item.title }}</h3>
          <div class="tags">
            <span v-for="tag in item.tags" :key="tag">{{ tag }}</span>
          </div>
          <div class="stats">
            <span>{{ formatNum(item.views) }} 浏览</span>
            <span>{{ item.favorites }} 收藏</span>
            <span>热度 {{ item.hot }}</span>
          </div>
        </div>
        <button type="button" class="detail" @click="router.push(`/bank/${item.id}`)">
          查看详情
        </button>
      </article>
      <div v-if="!items.length" class="empty">暂无匹配题目</div>
    </div>

    <div class="pager">
      <button type="button" :disabled="page <= 1" @click="emit('update:page', page - 1)">上一页</button>
      <span>{{ page }} / {{ pageCount() }}</span>
      <button type="button" :disabled="page >= pageCount()" @click="emit('update:page', page + 1)">下一页</button>
    </div>
  </div>
</template>

<style scoped lang="scss">
.tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
  button {
    height: 36px;
    padding: 0 16px;
    border: 0;
    border-radius: 10px;
    background: transparent;
    color: #64748b;
    font-size: 14px;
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
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 20px 22px;
  background: #fff;
  border: 1px solid #e8eef5;
  border-radius: 16px;
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.06);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  }
}
.main {
  min-width: 0;
  flex: 1;
}
.diff {
  display: inline-flex;
  height: 24px;
  padding: 0 10px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  align-items: center;
  &.easy {
    background: #e8f8ef;
    color: #16a34a;
  }
  &.medium {
    background: #fff7e8;
    color: #ea580c;
  }
  &.hard {
    background: #ffecec;
    color: #ef4444;
  }
}
h3 {
  margin: 10px 0 8px;
  font-size: 16px;
  font-weight: 650;
  color: #0f172a;
  line-height: 1.4;
}
.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  span {
    font-size: 12px;
    color: #64748b;
    background: #f5f8fc;
    border-radius: 6px;
    padding: 2px 8px;
  }
}
.stats {
  margin-top: 10px;
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #94a3b8;
}
.detail {
  flex-shrink: 0;
  height: 36px;
  padding: 0 16px;
  border: 0;
  border-radius: 10px;
  background: #1677ff;
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  &:hover {
    background: #0f6bef;
  }
}
.empty {
  padding: 48px;
  text-align: center;
  color: #94a3b8;
  background: #fff;
  border-radius: 16px;
}
.pager {
  margin-top: 20px;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  color: #64748b;
  button {
    height: 34px;
    padding: 0 14px;
    border: 1px solid #e8eef5;
    border-radius: 8px;
    background: #fff;
    color: #334155;
    cursor: pointer;
    &:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }
    &:not(:disabled):hover {
      border-color: #1677ff;
      color: #1677ff;
    }
  }
}
</style>
