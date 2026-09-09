<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { mallApi } from '@/api'
import { fileUrl, formatTime, orderStatusLabel, pointsText } from '@/utils/format'
import type { MallOrder } from '@/types/models'

const router = useRouter()
const orders = ref<MallOrder[]>([])

onMounted(async () => {
  const page = await mallApi.orders()
  orders.value = page.records || []
})
</script>

<template>
  <div class="page-wrap">
    <h1>我的订单</h1>
    <div class="ms-card list">
      <div v-for="item in orders" :key="item.id" class="row" @click="router.push(`/mall/orders/${item.id}`)">
        <img v-if="item.coverUrl" :src="fileUrl(item.coverUrl)" alt="" />
        <div class="main">
          <div class="hd">
            <b>{{ item.productName }}</b>
            <a-tag>{{ orderStatusLabel(item.status) }}</a-tag>
          </div>
          <div>{{ pointsText(item.pointsCost) }} · {{ formatTime(item.createTime) }}</div>
        </div>
      </div>
      <div v-if="!orders.length" class="empty">暂无订单</div>
    </div>
  </div>
</template>

<style scoped>
.list { padding: 8px 20px; }
.row { display: flex; gap: 12px; padding: 16px 0; border-bottom: 1px solid #f3f4f6; cursor: pointer; }
.row img { width: 64px; height: 64px; object-fit: cover; border-radius: 8px; }
.hd { display: flex; justify-content: space-between; }
.empty { padding: 40px 0; text-align: center; color: #9ca3af; }
</style>
