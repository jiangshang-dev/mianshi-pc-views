<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { message } from 'ant-design-vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import PageHero from '@/components/common/PageHero.vue'
import SearchBar from '@/components/common/SearchBar.vue'
import PointsCard from '@/components/mall/PointsCard.vue'
import MallCategory from '@/components/mall/MallCategory.vue'
import ProductGrid from '@/components/mall/ProductGrid.vue'
import { mallApi, pointsApi } from '@/api'
import type { MallCategory as ApiCat, MallProduct } from '@/types/models'
import type { MallCategoryItem, MallProductItem } from '@/types/mall'
import { fileUrl } from '@/utils/format'

const router = useRouter()
const userStore = useUserStore()
const keyword = ref('')
const categoryId = ref('all')
const sort = ref('recommend')
const categories = ref<MallCategoryItem[]>([{ id: 'all', name: '全部商品', icon: '🛒' }])
const products = ref<MallProductItem[]>([])
const points = ref(0)
const checkinReward = ref(10)
const streak = ref(0)
const todayChecked = ref(false)
const loading = ref(false)

function toProduct(p: MallProduct): MallProductItem {
  return {
    id: p.id,
    name: p.name || '商品',
    cover: p.coverUrl ? fileUrl(p.coverUrl) : '🎁',
    points: p.effectivePointsPrice ?? p.pointsPrice ?? 0,
    categoryId: p.categoryId || 'all',
    recommended: true,
    isNew: false,
  }
}

async function loadMeta() {
  const cats = await mallApi.categories().catch(() => [] as ApiCat[])
  categories.value = [
    { id: 'all', name: '全部商品', icon: '🛒' },
    ...cats.map((c) => ({ id: c.id, name: c.name || '分类', icon: c.icon || '🎁' })),
  ]
  if (userStore.loggedIn) {
    const me = await pointsApi.me().catch(() => null)
    if (me) {
      points.value = me.points || 0
      streak.value = me.streak || 0
      todayChecked.value = !!me.todayChecked
      checkinReward.value = me.todayReward || 10
      userStore.applyPoints(me)
    }
  }
}

async function loadProducts() {
  loading.value = true
  try {
    const rows = await mallApi.products(categoryId.value === 'all' ? undefined : categoryId.value)
    let list = (rows || []).map(toProduct)
    const q = keyword.value.trim().toLowerCase()
    if (q) list = list.filter((p) => p.name.toLowerCase().includes(q))
    if (sort.value === 'asc') list = [...list].sort((a, b) => a.points - b.points)
    if (sort.value === 'desc') list = [...list].sort((a, b) => b.points - a.points)
    products.value = list
  } catch {
    products.value = []
  } finally {
    loading.value = false
  }
}

function onSearch(q: string) {
  keyword.value = q
  void loadProducts()
}

async function onCheckin() {
  if (!userStore.loggedIn) {
    router.push({ path: '/login', query: { redirect: '/mall' } })
    return
  }
  try {
    const r = await pointsApi.checkin()
    message.success(r.already ? '今日已签到' : `签到成功，+${r.awarded || checkinReward.value} 积分`)
    todayChecked.value = true
    await userStore.refreshExtras()
    points.value = userStore.points
    streak.value = userStore.streak
  } catch (e) {
    message.error((e as Error).message || '签到失败')
  }
}

function onExchange(id: string) {
  if (!userStore.loggedIn) {
    router.push({ path: '/login', query: { redirect: `/mall/product/${id}` } })
    return
  }
  router.push(`/mall/confirm/${id}`)
}

watch([categoryId, sort], () => void loadProducts())
onMounted(async () => {
  await loadMeta()
  await loadProducts()
})

const displayProducts = computed(() => products.value)
</script>

<template>
  <div class="mall-page">
    <PageHero title="积分商城" subtitle="用积分兑换好礼，学习更有动力">
      <template #search>
        <SearchBar v-model="keyword" placeholder="搜索商品名称..." @search="onSearch" />
      </template>
      <template #illustration>
        <div class="illu gift"><div class="box" /><div class="coin c1" /><div class="coin c2" /></div>
      </template>
    </PageHero>

    <div class="page-wrap body">
      <PointsCard
        :points="points"
        :checkin-reward="checkinReward"
        :streak="streak"
        :today-checked="todayChecked"
        @checkin="onCheckin"
      />
      <div class="layout">
        <MallCategory :items="categories" :active-id="categoryId" @select="categoryId = $event" />
        <div>
          <p v-if="loading" class="tip">加载中...</p>
          <ProductGrid v-model:sort="sort" :items="displayProducts" @exchange="onExchange" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.body { padding: 8px 0 40px; }
.tip { color: #94a3b8; font-size: 13px; margin-bottom: 8px; }
.layout {
  margin-top: 24px;
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr);
  gap: 18px;
  align-items: start;
}
.illu { width: 180px; height: 140px; position: relative; }
.gift .box {
  position: absolute; left: 48px; bottom: 24px; width: 90px; height: 70px;
  border-radius: 12px; background: linear-gradient(145deg, #60a5fa, #1677ff);
  &::before {
    content: ''; position: absolute; left: 10px; right: 10px; top: -18px; height: 24px;
    border-radius: 10px 10px 4px 4px; background: #93c5fd;
  }
}
.coin {
  position: absolute; width: 28px; height: 28px; border-radius: 50%;
  background: radial-gradient(circle at 30% 30%, #fde68a, #f59e0b);
  &.c1 { right: 36px; top: 28px; }
  &.c2 { right: 18px; top: 56px; width: 20px; height: 20px; }
}
@media (max-width: 1000px) {
  .layout { grid-template-columns: 1fr; }
}
</style>
