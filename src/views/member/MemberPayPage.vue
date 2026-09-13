<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message, QRCode } from 'ant-design-vue'
import { CheckCircleFilled } from '@ant-design/icons-vue'
import { memberApi } from '@/api'
import { useUserStore } from '@/stores/user'
import { fenText, formatExpireDateTime, memberExpireLabel } from '@/utils/format'
import type { PcMemberOrder } from '@/types/models'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const orderId = computed(() => String(route.query.orderId || ''))
const order = ref<PcMemberOrder | null>(null)
const loading = ref(true)
const syncing = ref(false)
const paid = ref(false)
let timer: ReturnType<typeof setInterval> | null = null

const amountText = computed(() => fenText(order.value?.amountFen))

async function load() {
  if (!orderId.value) {
    message.error('缺少订单号')
    return
  }
  loading.value = true
  try {
    order.value = await memberApi.getOrder(orderId.value)
    if (order.value.status === 'paid') {
      await onPaid()
    }
  } catch (e) {
    message.error((e as Error).message || '加载订单失败')
  } finally {
    loading.value = false
  }
}

async function syncOnce() {
  if (!orderId.value || paid.value || syncing.value) return
  syncing.value = true
  try {
    order.value = await memberApi.syncOrder(orderId.value)
    if (order.value.status === 'paid') {
      await onPaid()
    }
  } catch {
    /* 轮询中忽略短暂错误 */
  } finally {
    syncing.value = false
  }
}

async function onPaid() {
  if (paid.value) return
  paid.value = true
  stopPoll()
  try {
    const me = await memberApi.me()
    userStore.member = me
  } catch {
    /* ignore */
  }
  message.success('支付成功，会员已开通')
}

function startPoll() {
  stopPoll()
  timer = setInterval(() => {
    void syncOnce()
  }, 2500)
}

function stopPoll() {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}

onMounted(async () => {
  await load()
  if (!paid.value) startPoll()
})

onBeforeUnmount(stopPoll)
</script>

<template>
  <div class="page-wrap pay-page">
    <a-spin :spinning="loading">
      <div v-if="paid" class="card ok">
        <CheckCircleFilled class="ico" />
        <h1>支付成功</h1>
        <p>恭喜你成为码上 Offer 会员</p>
        <div class="meta">
          <div><span>套餐</span><b>{{ order?.planName || userStore.member?.planName || '—' }}</b></div>
          <div>
            <span>有效期</span>
            <b>{{ userStore.member?.lifetime ? '永久有效' : formatExpireDateTime(userStore.member?.expireTime) || memberExpireLabel(userStore.member) || '—' }}</b>
          </div>
        </div>
        <div class="ops">
          <a-button type="primary" size="large" @click="router.replace('/member')">查看会员权益</a-button>
          <a-button size="large" @click="router.replace('/')">开始学习</a-button>
        </div>
      </div>

      <div v-else-if="order" class="card">
        <h1>支付宝扫码支付</h1>
        <p class="tip">请使用支付宝 App 扫描下方二维码完成支付。支付成功后本页会自动开通会员。</p>
        <div class="amount">{{ amountText }}</div>
        <div class="plan">{{ order.planName }} · 订单号 {{ order.orderNo }}</div>

        <div class="qr-wrap">
          <QRCode v-if="order.qrCode" :value="order.qrCode" :size="220" error-level="M" />
          <div v-else class="qr-empty">二维码生成中，请稍后刷新…</div>
        </div>

        <p class="status">{{ syncing ? '正在确认支付结果…' : '等待扫码支付' }}</p>
        <div class="ops">
          <a-button type="primary" :loading="syncing" @click="syncOnce">我已支付，刷新结果</a-button>
          <a-button @click="router.replace('/member')">返回会员中心</a-button>
        </div>
        <p class="note">后续将支持微信支付、Apple Pay 等更多渠道；当前仅开放支付宝扫码。</p>
      </div>
    </a-spin>
  </div>
</template>

<style scoped lang="scss">
.pay-page {
  min-height: 70vh;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 32px 0 48px;
}
.card {
  width: min(520px, 100%);
  margin: 0 auto;
  background: #fff;
  border: 1px solid #e8eef5;
  border-radius: 18px;
  padding: 28px 28px 32px;
  box-shadow: 0 12px 36px rgba(15, 23, 42, 0.06);
  text-align: center;
  h1 {
    margin: 0;
    font-size: 24px;
    color: #0f172a;
  }
}
.tip {
  margin: 10px 0 0;
  color: #64748b;
  font-size: 14px;
  line-height: 1.6;
}
.amount {
  margin-top: 18px;
  font-size: 36px;
  font-weight: 800;
  color: #1677ff;
}
.plan {
  margin-top: 6px;
  color: #94a3b8;
  font-size: 13px;
}
.qr-wrap {
  margin: 22px auto 12px;
  width: 248px;
  height: 248px;
  border-radius: 16px;
  border: 1px solid #e8eef5;
  display: grid;
  place-items: center;
  background: #fafbfc;
}
.qr-empty {
  color: #94a3b8;
  font-size: 13px;
  padding: 16px;
}
.status {
  color: #64748b;
  font-size: 13px;
}
.ops {
  margin-top: 16px;
  display: flex;
  justify-content: center;
  gap: 10px;
  flex-wrap: wrap;
}
.note {
  margin: 18px 0 0;
  font-size: 12px;
  color: #94a3b8;
}
.ok {
  .ico {
    font-size: 52px;
    color: #22c55e;
  }
  h1 { margin-top: 12px; }
  p { color: #64748b; }
}
.meta {
  margin: 18px 0 8px;
  text-align: left;
  background: #f8fafc;
  border-radius: 12px;
  padding: 12px 16px;
  div {
    display: flex;
    justify-content: space-between;
    padding: 6px 0;
    span { color: #94a3b8; }
    b { color: #0f172a; }
  }
}
</style>
