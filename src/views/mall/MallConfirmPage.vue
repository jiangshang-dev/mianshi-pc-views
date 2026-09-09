<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { mallApi } from '@/api'
import { useUserStore } from '@/stores/user'
import { fileUrl, pointsText } from '@/utils/format'
import type { MallAddress, MallProduct } from '@/types/models'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const product = ref<MallProduct | null>(null)
const addresses = ref<MallAddress[]>([])
const addressId = ref('')
const quantity = ref(1)
const remark = ref('')
const submitting = ref(false)

const cost = computed(() => {
  if (!product.value) return 0
  const unit = product.value.effectivePointsPrice ?? product.value.pointsPrice ?? 0
  return unit * quantity.value
})

onMounted(async () => {
  product.value = await mallApi.product(String(route.params.id))
  addresses.value = await mallApi.addresses().catch(() => [])
  addressId.value = addresses.value.find((a) => a.isDefault === 1)?.id || addresses.value[0]?.id || ''
  await userStore.refreshExtras()
})

async function submit() {
  if (!product.value) return
  if (product.value.goodsType === 'physical' && !addressId.value) {
    return message.warning('请先选择收货地址')
  }
  if ((product.value.payType || 'points') === 'cash') {
    return message.info('现金商品请前往鸿蒙 App 支付')
  }
  submitting.value = true
  try {
    const order = await mallApi.createOrder({
      productId: product.value.id,
      quantity: quantity.value,
      addressId: addressId.value,
      remark: remark.value,
      payType: 'points',
    })
    message.success('兑换成功')
    await userStore.refreshExtras()
    router.replace(`/mall/orders/${order.id}`)
  } catch (e) {
    message.error((e as Error).message)
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="page-wrap" v-if="product">
    <div class="ms-card box">
      <h1>确认兑换</h1>
      <div class="row">
        <img v-if="product.coverUrl" :src="fileUrl(product.coverUrl)" alt="" />
        <div>
          <h3>{{ product.name }}</h3>
          <div class="price">{{ pointsText(product.effectivePointsPrice ?? product.pointsPrice) }}</div>
        </div>
      </div>
      <a-form layout="vertical">
        <a-form-item label="数量">
          <a-input-number v-model:value="quantity" :min="1" :max="99" />
        </a-form-item>
        <a-form-item v-if="product.goodsType === 'physical'" label="收货地址">
          <a-select v-model:value="addressId" :options="addresses.map(a => ({
            value: a.id,
            label: `${a.receiverName} ${a.receiverPhone} ${a.province}${a.city}${a.district}${a.detail}`,
          }))" />
          <a @click="router.push('/mall/address')">管理地址</a>
        </a-form-item>
        <a-form-item label="备注">
          <a-textarea v-model:value="remark" :rows="2" />
        </a-form-item>
      </a-form>
      <p>应付：<b>{{ pointsText(cost) }}</b> · 当前积分 {{ userStore.points }}</p>
      <a-button type="primary" size="large" :loading="submitting" @click="submit">确认兑换</a-button>
    </div>
  </div>
</template>

<style scoped>
.box { padding: 24px; max-width: 720px; }
.row { display: flex; gap: 16px; margin: 16px 0 24px; }
.row img { width: 96px; height: 96px; object-fit: cover; border-radius: 10px; }
.price { color: #fa8c16; }
</style>
