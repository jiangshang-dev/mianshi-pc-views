<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { message } from 'ant-design-vue'
import { mallApi } from '@/api'
import { fileUrl, formatTime, orderStatusLabel, pointsText } from '@/utils/format'
import type { MallOrder } from '@/types/models'

const route = useRoute()
const order = ref<MallOrder | null>(null)

async function load() {
  order.value = await mallApi.order(String(route.params.id))
}

async function cancel() {
  await mallApi.cancel(String(route.params.id))
  message.success('已取消')
  await load()
}

async function confirm() {
  await mallApi.confirm(String(route.params.id))
  message.success('已确认收货')
  await load()
}

onMounted(load)
</script>

<template>
  <div class="page-wrap" v-if="order">
    <div class="ms-card box">
      <h1>订单 {{ order.orderNo }}</h1>
      <a-tag>{{ orderStatusLabel(order.status) }}</a-tag>
      <div class="row">
        <img v-if="order.coverUrl" :src="fileUrl(order.coverUrl)" alt="" />
        <div>
          <h3>{{ order.productName }}</h3>
          <p>数量 {{ order.quantity }} · {{ pointsText(order.pointsCost) }}</p>
          <p>下单时间 {{ formatTime(order.createTime) }}</p>
        </div>
      </div>
      <p v-if="order.receiverName">收货人 {{ order.receiverName }} {{ order.receiverPhone }} {{ order.receiverRegion }}{{ order.receiverDetail }}</p>
      <p v-if="order.logisticsNo">物流 {{ order.logisticsCompany }} {{ order.logisticsNo }}</p>
      <p v-if="order.panUrl">网盘 {{ order.panUrl }} 提取码 {{ order.panCode }}</p>
      <div class="ops">
        <a-button v-if="order.status === 'pending_pay' || order.status === 'paid'" @click="cancel">取消订单</a-button>
        <a-button v-if="order.status === 'shipped'" type="primary" @click="confirm">确认收货</a-button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.box { padding: 24px; }
.row { display: flex; gap: 16px; margin: 16px 0; }
.row img { width: 88px; height: 88px; object-fit: cover; border-radius: 10px; }
.ops { display: flex; gap: 8px; }
</style>
