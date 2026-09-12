<script setup lang="ts">
import { useRouter } from 'vue-router'
import type { MallProductItem } from '@/types/mall'

defineProps<{
  items: MallProductItem[]
  sort: string
}>()

const emit = defineEmits<{
  'update:sort': [string]
  exchange: [string]
}>()

const router = useRouter()
const sorts = [
  { key: 'recommend', label: '推荐商品' },
  { key: 'latest', label: '最新上架' },
  { key: 'asc', label: '积分从低到高' },
  { key: 'desc', label: '积分从高到低' },
]

function formatPoints(n: number) {
  return `${n.toLocaleString('zh-CN')}积分`
}

function goDetail(id: string) {
  router.push(`/mall/product/${id}`)
}
</script>

<template>
  <section>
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

    <div class="grid">
      <article v-for="item in items" :key="item.id" class="card">
        <div class="cover" @click="goDetail(item.id)">
          <img v-if="item.cover.startsWith('http') || item.cover.startsWith('/')" :src="item.cover" alt="" />
          <span v-else>{{ item.cover }}</span>
        </div>
        <h3 @click="goDetail(item.id)">{{ item.name }}</h3>
        <div class="points">{{ formatPoints(item.points) }}</div>
        <button type="button" class="buy" @click="emit('exchange', item.id)">立即兑换</button>
      </article>
    </div>
  </section>
</template>

<style scoped lang="scss">
.tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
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
.grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}
.card {
  background: #fff;
  border: 1px solid #e8eef5;
  border-radius: 16px;
  padding: 14px;
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.06);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  }
}
.cover {
  aspect-ratio: 1;
  border-radius: 12px;
  background: linear-gradient(145deg, #eef5ff, #f8fbff);
  display: grid;
  place-items: center;
  font-size: 48px;
  cursor: pointer;
  margin-bottom: 12px;
  overflow: hidden;
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}
h3 {
  margin: 0;
  font-size: 15px;
  color: #0f172a;
  cursor: pointer;
  min-height: 42px;
  line-height: 1.4;
}
.points {
  margin: 8px 0 12px;
  color: #ff4d4f;
  font-size: 18px;
  font-weight: 700;
}
.buy {
  width: 100%;
  height: 38px;
  border: 0;
  border-radius: 10px;
  background: #1677ff;
  color: #fff;
  font-weight: 600;
  cursor: pointer;
  &:hover {
    background: #0f6bef;
  }
}
@media (max-width: 1200px) {
  .grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
@media (max-width: 800px) {
  .grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
