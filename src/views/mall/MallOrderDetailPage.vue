<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import {
  CheckCircleFilled,
  CustomerServiceOutlined,
  CrownFilled,
  CopyOutlined,
  RightOutlined,
  ReloadOutlined,
  UserOutlined,
} from '@ant-design/icons-vue'
import { bookApi, mallApi } from '@/api'
import {
  fenText,
  fileUrl,
  formatTime,
  goodsLabel,
  orderStatusLabel,
  pointsText,
} from '@/utils/format'
import type { MallOrder } from '@/types/models'
import type { BookItem } from '@/types/home'

const route = useRoute()
const router = useRouter()
const order = ref<MallOrder | null>(null)
const loading = ref(true)
const acting = ref(false)
const recommends = ref<BookItem[]>([])
const recOffset = ref(0)

const isSuccess = computed(() => {
  const s = order.value?.status
  return s === 'received' || s === 'paid' || s === 'shipped'
})

const isMemberGoods = computed(() => {
  const name = order.value?.productName || ''
  return name.includes('会员')
})

const bannerTitle = computed(() => {
  const s = order.value?.status
  if (s === 'received') return '订单已完成'
  if (s === 'paid') return isMemberGoods.value ? '订单支付成功' : '支付成功，待发货'
  if (s === 'shipped') return '商品已发货'
  if (s === 'pending_pay') return '订单待支付'
  if (s === 'cancelled') return '订单已取消'
  return '订单详情'
})

const bannerDesc = computed(() => {
  const s = order.value?.status
  if (s === 'cancelled') return '订单已取消，如有疑问可联系客服。'
  if (s === 'pending_pay') return '请尽快完成支付，超时可能会自动取消。'
  if (s === 'shipped') return '物流已发出，请留意收货信息。'
  return '感谢你的支持！祝你学习愉快，早日拿到心仪的 Offer!'
})

const statusColor = computed(() => {
  const s = order.value?.status
  if (s === 'received' || s === 'paid') return 'success'
  if (s === 'shipped') return 'processing'
  if (s === 'pending_pay') return 'warning'
  if (s === 'cancelled') return 'default'
  return 'default'
})

const payMethodLabel = computed(() => {
  const ch = (order.value?.payChannel || order.value?.payType || '').toLowerCase()
  if (ch.includes('wechat') || ch.includes('wx')) return '微信支付'
  if (ch.includes('alipay') || ch.includes('ali')) return '支付宝'
  if (ch.includes('apple')) return 'Apple Pay'
  if (ch === 'points' || ch === 'point' || (order.value?.pointsCost || 0) > 0) return '积分支付'
  if (ch === 'cash') return '现金支付'
  return ch || '积分支付'
})

const amountLabel = computed(() => {
  const o = order.value
  if (!o) return '-'
  const pts = o.pointsCost || 0
  const fen = o.payAmountFen ?? o.amountFen ?? 0
  if (pts > 0 && fen > 0) return `${pointsText(pts)} + ${fenText(fen)}`
  if (pts > 0) return pointsText(pts)
  if (fen > 0) return fenText(fen)
  return '免费'
})

const unitPriceLabel = computed(() => {
  const o = order.value
  if (!o) return '-'
  const qty = Math.max(1, o.quantity || 1)
  const pts = o.pointsCost || 0
  const fen = o.payAmountFen ?? o.amountFen ?? 0
  if (pts > 0) return pointsText(Math.round(pts / qty))
  if (fen > 0) return fenText(Math.round(fen / qty))
  return '免费'
})

const orderTypeLabel = computed(() => {
  if (isMemberGoods.value) return '会员开通'
  const t = order.value?.goodsType
  if (t === 'physical') return '实物兑换'
  if (t === 'pan') return '网盘资源'
  return `${goodsLabel(t)}兑换`
})

const productDesc = computed(() => {
  if (isMemberGoods.value) return '解锁海量题库、技术图书、精选专栏等会员权益'
  if (order.value?.goodsType === 'pan') return '兑换成功后可在本页查看网盘链接与提取码'
  if (order.value?.goodsType === 'physical') return '请留意收货信息与物流进度'
  return '积分商城兑换商品'
})

const tradeNo = computed(
  () => order.value?.iapOrderId || order.value?.orderNo || '-',
)

async function load() {
  loading.value = true
  try {
    order.value = await mallApi.order(String(route.params.id))
  } catch (e) {
    message.error((e as Error).message || '加载订单失败')
  } finally {
    loading.value = false
  }
}

async function loadRecs() {
  try {
    const page = await bookApi.list({ pageNo: 1, pageSize: 12, tab: 'recommend' })
    recommends.value = page.records || []
  } catch {
    recommends.value = []
  }
}

const visibleRecs = computed(() => {
  const list = recommends.value
  if (!list.length) return []
  const start = recOffset.value % list.length
  const out: BookItem[] = []
  for (let i = 0; i < Math.min(3, list.length); i++) {
    out.push(list[(start + i) % list.length])
  }
  return out
})

function refreshRecs() {
  if (!recommends.value.length) return
  recOffset.value = (recOffset.value + 3) % recommends.value.length
}

async function copyNo() {
  const no = order.value?.orderNo
  if (!no) return
  try {
    await navigator.clipboard.writeText(no)
    message.success('订单号已复制')
  } catch {
    message.info(no)
  }
}

async function cancel() {
  acting.value = true
  try {
    await mallApi.cancel(String(route.params.id))
    message.success('已取消')
    await load()
  } catch (e) {
    message.error((e as Error).message)
  } finally {
    acting.value = false
  }
}

async function confirm() {
  acting.value = true
  try {
    await mallApi.confirm(String(route.params.id))
    message.success('已确认收货')
    await load()
  } catch (e) {
    message.error((e as Error).message)
  } finally {
    acting.value = false
  }
}

function recMeta(item: BookItem) {
  const reads = item.viewCount || 0
  const n = reads >= 1000 ? `${(reads / 1000).toFixed(1).replace(/\.0$/, '')}k` : String(reads)
  return `技术图书 · ${n} 人在读`
}

onMounted(async () => {
  await Promise.all([load(), loadRecs()])
})
</script>

<template>
  <div class="page-wrap order-page">
    <nav class="crumb">
      <a @click="router.push('/')">首页</a>
      <span>/</span>
      <a @click="router.push('/mall/orders')">订单中心</a>
      <span>/</span>
      <em>订单详情</em>
    </nav>

    <a-spin :spinning="loading">
      <template v-if="order">
        <section class="banner" :class="{ ok: isSuccess, warn: order.status === 'pending_pay', bad: order.status === 'cancelled' }">
          <div class="banner-left">
            <CheckCircleFilled v-if="isSuccess" class="ok-ico" />
            <div>
              <h1>{{ bannerTitle }}</h1>
              <p>{{ bannerDesc }}</p>
            </div>
          </div>
          <div class="banner-art" aria-hidden="true">
            <div class="sheet">
              <span /><span /><span />
              <i>✓</i>
            </div>
            <em>学习不止，未来可期！</em>
          </div>
        </section>

        <div class="layout">
          <div class="main">
            <section class="card">
              <h2>订单信息</h2>
              <div class="info-grid">
                <div class="cell">
                  <label>订单编号</label>
                  <div class="val">
                    <b>{{ order.orderNo }}</b>
                    <button type="button" class="copy" @click="copyNo"><CopyOutlined /> 复制</button>
                  </div>
                </div>
                <div class="cell">
                  <label>订单状态</label>
                  <div class="val"><a-tag :color="statusColor">{{ orderStatusLabel(order.status) }}</a-tag></div>
                </div>
                <div class="cell">
                  <label>下单时间</label>
                  <div class="val">{{ formatTime(order.createTime) || '-' }}</div>
                </div>
                <div class="cell">
                  <label>支付时间</label>
                  <div class="val">{{ formatTime(order.paidTime) || (isSuccess ? formatTime(order.createTime) : '-') }}</div>
                </div>
                <div class="cell">
                  <label>支付方式</label>
                  <div class="val">{{ payMethodLabel }}</div>
                </div>
                <div class="cell">
                  <label>订单金额</label>
                  <div class="val money">{{ amountLabel }}</div>
                </div>
                <div class="cell">
                  <label>订单类型</label>
                  <div class="val">{{ orderTypeLabel }}</div>
                </div>
              </div>
            </section>

            <section class="card">
              <h2>商品信息</h2>
              <div class="goods">
                <div class="g-cover">
                  <img v-if="order.coverUrl" :src="fileUrl(order.coverUrl)" alt="" />
                  <div v-else class="g-fallback"><CrownFilled /></div>
                </div>
                <div class="g-main">
                  <h3>{{ order.productName }}</h3>
                  <p>{{ productDesc }}</p>
                </div>
                <div class="g-col">
                  <span>单价</span>
                  <b>{{ unitPriceLabel }}</b>
                </div>
                <div class="g-col">
                  <span>数量</span>
                  <b>{{ order.quantity || 1 }}</b>
                </div>
                <div class="g-col">
                  <span>小计</span>
                  <b class="money">{{ amountLabel }}</b>
                </div>
              </div>
            </section>

            <section v-if="order.receiverName || order.logisticsNo || order.panUrl" class="card">
              <h2>履约信息</h2>
              <div v-if="order.receiverName" class="line">
                <label>收货地址</label>
                <div>{{ order.receiverName }} {{ order.receiverPhone }} · {{ order.receiverRegion }}{{ order.receiverDetail }}</div>
              </div>
              <div v-if="order.logisticsNo" class="line">
                <label>物流信息</label>
                <div>{{ order.logisticsCompany || '快递' }} {{ order.logisticsNo }}</div>
              </div>
              <div v-if="order.panUrl" class="line">
                <label>网盘资源</label>
                <div>
                  <a :href="order.panUrl" target="_blank" rel="noreferrer">{{ order.panUrl }}</a>
                  <span v-if="order.panCode"> · 提取码 {{ order.panCode }}</span>
                </div>
              </div>
            </section>

            <section class="card">
              <h2>支付信息</h2>
              <div class="pay-row">
                <div class="pay-left">
                  <div class="pay-badge">{{ payMethodLabel.slice(0, 1) }}</div>
                  <div>
                    <b>{{ payMethodLabel }}</b>
                    <p>交易单号 {{ tradeNo }}</p>
                  </div>
                </div>
                <div class="pay-right">
                  <a-tag :color="order.status === 'cancelled' || order.status === 'pending_pay' ? statusColor : 'success'">
                    {{ order.status === 'pending_pay' ? '待支付' : order.status === 'cancelled' ? '已取消' : '支付成功' }}
                  </a-tag>
                  <span>{{ formatTime(order.paidTime || order.createTime) }}</span>
                </div>
              </div>
            </section>
          </div>

          <aside class="side">
            <section class="card ops">
              <h2>操作</h2>
              <button
                v-if="isMemberGoods && isSuccess"
                type="button"
                class="btn-primary"
                @click="router.push('/member')"
              >
                去使用会员权益 <RightOutlined />
              </button>
              <button
                v-else-if="order.status === 'shipped'"
                type="button"
                class="btn-primary"
                :disabled="acting"
                @click="confirm"
              >
                确认收货
              </button>
              <button
                v-else
                type="button"
                class="btn-primary"
                @click="router.push('/mall')"
              >
                继续逛商城 <RightOutlined />
              </button>

              <div class="btn-row">
                <button type="button" class="btn-soft" @click="router.push(isMemberGoods ? '/member' : '/mall/orders')">
                  <UserOutlined /> {{ isMemberGoods ? '查看我的会员' : '我的订单' }}
                </button>
                <button type="button" class="btn-soft" @click="router.push('/contact')">
                  <CustomerServiceOutlined /> 联系客服
                </button>
              </div>

              <button
                v-if="order.status === 'pending_pay' || order.status === 'paid'"
                type="button"
                class="btn-ghost"
                :disabled="acting"
                @click="cancel"
              >
                取消订单
              </button>
            </section>

            <section class="thanks">
              <CrownFilled />
              <p>感谢你的支持！和码上Offer一起，遇见更好的自己</p>
            </section>

            <section class="card rec">
              <div class="rec-hd">
                <h2>为您推荐</h2>
                <button type="button" @click="refreshRecs"><ReloadOutlined /> 换一批</button>
              </div>
              <div
                v-for="item in visibleRecs"
                :key="item.id"
                class="rec-item"
                @click="router.push(`/book/${item.id}`)"
              >
                <div class="rec-cover" :style="item.coverUrl ? { backgroundImage: `url(${fileUrl(item.coverUrl)})` } : undefined">
                  {{ (item.title || '书').slice(0, 1) }}
                </div>
                <div class="rec-main">
                  <b>{{ item.title }}</b>
                  <span>{{ recMeta(item) }}</span>
                </div>
                <RightOutlined />
              </div>
              <div v-if="!visibleRecs.length" class="empty">暂无推荐</div>
            </section>
          </aside>
        </div>
      </template>
    </a-spin>
  </div>
</template>

<style scoped lang="scss">
.order-page {
  padding-bottom: 48px;
}
.crumb {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 8px 0 16px;
  font-size: 13px;
  color: #94a3b8;
  a {
    color: #64748b;
    cursor: pointer;
    &:hover { color: #1677ff; }
  }
  em {
    font-style: normal;
    color: #0f172a;
  }
}
.banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 28px 32px;
  border-radius: 18px;
  background: linear-gradient(135deg, #f0f7ff 0%, #e8f3ff 55%, #f8fbff 100%);
  border: 1px solid #dbeafe;
  margin-bottom: 18px;
  &.warn {
    background: linear-gradient(135deg, #fffbeb, #fef3c7);
    border-color: #fde68a;
    .ok-ico { color: #f59e0b; }
  }
  &.bad {
    background: linear-gradient(135deg, #f8fafc, #e2e8f0);
    border-color: #e2e8f0;
    .ok-ico { color: #94a3b8; }
  }
}
.banner-left {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  .ok-ico {
    font-size: 42px;
    color: #22c55e;
    margin-top: 2px;
  }
  h1 {
    margin: 0;
    font-size: 28px;
    color: #0f172a;
  }
  p {
    margin: 8px 0 0;
    color: #64748b;
    font-size: 14px;
    line-height: 1.6;
  }
}
.banner-art {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
  .sheet {
    position: relative;
    width: 86px;
    height: 96px;
    border-radius: 12px;
    background: #fff;
    border: 2px solid #93c5fd;
    padding: 18px 14px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    span {
      height: 8px;
      border-radius: 4px;
      background: #dbeafe;
    }
    i {
      position: absolute;
      right: -10px;
      bottom: -8px;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      background: #1677ff;
      color: #fff;
      font-style: normal;
      display: grid;
      place-items: center;
      font-size: 14px;
      font-weight: 700;
    }
  }
  em {
    font-style: italic;
    color: #60a5fa;
    font-size: 13px;
  }
}
.layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  gap: 16px;
  align-items: start;
}
.main {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.side {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.card {
  background: #fff;
  border: 1px solid #e8eef5;
  border-radius: 16px;
  padding: 20px 22px;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.04);
  h2 {
    margin: 0 0 16px;
    font-size: 16px;
    color: #0f172a;
  }
}
.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px 24px;
}
.cell {
  label {
    display: block;
    font-size: 12px;
    color: #94a3b8;
    margin-bottom: 6px;
  }
  .val {
    color: #334155;
    font-size: 14px;
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    b { color: #0f172a; font-weight: 600; word-break: break-all; }
  }
  .money { color: #1677ff; font-weight: 700; font-size: 16px; }
}
.copy {
  border: 0;
  background: #eff6ff;
  color: #1677ff;
  border-radius: 6px;
  height: 26px;
  padding: 0 8px;
  font-size: 12px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  &:hover { background: #dbeafe; }
}
.goods {
  display: grid;
  grid-template-columns: 64px 1fr auto auto auto;
  gap: 16px;
  align-items: center;
}
.g-cover {
  width: 64px;
  height: 64px;
  border-radius: 12px;
  overflow: hidden;
  background: #fff7ed;
  img { width: 100%; height: 100%; object-fit: cover; }
}
.g-fallback {
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
  color: #f59e0b;
  font-size: 28px;
  background: linear-gradient(135deg, #fff7ed, #ffedd5);
}
.g-main {
  min-width: 0;
  h3 { margin: 0; font-size: 16px; color: #0f172a; }
  p { margin: 6px 0 0; font-size: 13px; color: #94a3b8; }
}
.g-col {
  text-align: center;
  min-width: 72px;
  span { display: block; font-size: 12px; color: #94a3b8; margin-bottom: 4px; }
  b { font-size: 14px; color: #0f172a; }
  .money { color: #1677ff; }
}
.line {
  display: grid;
  grid-template-columns: 88px 1fr;
  gap: 12px;
  padding: 8px 0;
  font-size: 14px;
  color: #334155;
  label { color: #94a3b8; }
  a { color: #1677ff; word-break: break-all; }
}
.pay-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
.pay-left {
  display: flex;
  align-items: center;
  gap: 12px;
  b { display: block; color: #0f172a; }
  p { margin: 4px 0 0; color: #94a3b8; font-size: 12px; word-break: break-all; }
}
.pay-badge {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: #07c160;
  color: #fff;
  display: grid;
  place-items: center;
  font-weight: 700;
}
.pay-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
  color: #94a3b8;
  font-size: 12px;
}
.ops {
  .btn-primary {
    width: 100%;
    height: 44px;
    border: 0;
    border-radius: 12px;
    background: #1677ff;
    color: #fff;
    font-size: 15px;
    font-weight: 650;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    &:hover { background: #0f6bef; }
    &:disabled { opacity: 0.5; cursor: not-allowed; }
  }
  .btn-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    margin-top: 10px;
  }
  .btn-soft {
    height: 38px;
    border: 0;
    border-radius: 10px;
    background: #eff6ff;
    color: #1677ff;
    font-size: 13px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    &:hover { background: #dbeafe; }
  }
  .btn-ghost {
    width: 100%;
    margin-top: 10px;
    height: 36px;
    border: 1px solid #e8eef5;
    border-radius: 10px;
    background: #fff;
    color: #64748b;
    cursor: pointer;
    &:hover { border-color: #fecaca; color: #ef4444; }
  }
}
.thanks {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 16px;
  border-radius: 14px;
  background: linear-gradient(135deg, #eff6ff, #dbeafe);
  color: #1d4ed8;
  :deep(.anticon) { font-size: 20px; color: #f59e0b; }
  p { margin: 0; font-size: 13px; line-height: 1.5; }
}
.rec-hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  h2 { margin: 0; }
  button {
    border: 0;
    background: transparent;
    color: #1677ff;
    cursor: pointer;
    font-size: 13px;
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
}
.rec-item {
  display: grid;
  grid-template-columns: 44px 1fr auto;
  gap: 10px;
  align-items: center;
  padding: 10px 0;
  border-top: 1px solid #f1f5f9;
  cursor: pointer;
  &:first-of-type { border-top: 0; }
  &:hover b { color: #1677ff; }
  :deep(.anticon) { color: #cbd5e1; }
}
.rec-cover {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  background: #eff6ff center/cover no-repeat;
  color: #1677ff;
  display: grid;
  place-items: center;
  font-weight: 700;
}
.rec-main {
  min-width: 0;
  b {
    display: block;
    font-size: 13px;
    color: #0f172a;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  span {
    display: block;
    margin-top: 4px;
    font-size: 12px;
    color: #94a3b8;
  }
}
.empty {
  padding: 16px 0;
  text-align: center;
  color: #94a3b8;
  font-size: 13px;
}
@media (max-width: 980px) {
  .layout { grid-template-columns: 1fr; }
  .banner { flex-direction: column; align-items: flex-start; }
  .banner-art { display: none; }
  .goods {
    grid-template-columns: 56px 1fr;
    .g-col { text-align: left; }
  }
  .info-grid { grid-template-columns: 1fr; }
}
</style>
