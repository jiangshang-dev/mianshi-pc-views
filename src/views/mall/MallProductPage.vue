<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import MarkdownView from '@/components/MarkdownView.vue'
import { mallApi } from '@/api'
import { useUserStore } from '@/stores/user'
import { fileUrl, goodsLabel, productPrice } from '@/utils/format'
import type { MallProduct } from '@/types/models'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const product = ref<MallProduct | null>(null)

onMounted(async () => {
  try {
    product.value = await mallApi.product(String(route.params.id))
  } catch (e) {
    message.error((e as Error).message)
  }
})

function buy() {
  if (!userStore.loggedIn) {
    router.push({ path: '/login', query: { redirect: route.fullPath } })
    return
  }
  router.push(`/mall/confirm/${route.params.id}`)
}
</script>

<template>
  <div class="page-wrap" v-if="product">
    <div class="ms-card box">
      <div class="top">
        <img v-if="product.coverUrl" :src="fileUrl(product.coverUrl)" alt="" />
        <div v-else class="ph">🎁</div>
        <div>
          <a-tag>{{ goodsLabel(product.goodsType) }}</a-tag>
          <h1>{{ product.name }}</h1>
          <p>{{ product.subtitle }}</p>
          <div class="price">{{ productPrice(product.payType, product.effectivePointsPrice ?? product.pointsPrice, product.effectivePriceFen ?? product.priceFen) }}</div>
          <p>库存 {{ product.stock ?? '-' }} · 已兑 {{ product.soldCount || 0 }}</p>
          <a-button type="primary" size="large" @click="buy">去兑换</a-button>
          <p v-if="product.payType === 'cash'" class="tip">现金支付请在鸿蒙 App 内完成，网站支持积分兑换。</p>
        </div>
      </div>
      <h3>商品详情</h3>
      <MarkdownView :content="product.detail || product.virtualHint || '暂无详情'" />
    </div>
  </div>
</template>

<style scoped>
.box { padding: 24px; }
.top { display: grid; grid-template-columns: 280px 1fr; gap: 24px; }
.top img, .ph { width: 280px; height: 200px; object-fit: cover; border-radius: 12px; background: #fff7ed; display: grid; place-items: center; font-size: 48px; }
.price { color: #fa8c16; font-size: 24px; font-weight: 700; margin: 12px 0; }
.tip { color: #9ca3af; margin-top: 8px; }
</style>
