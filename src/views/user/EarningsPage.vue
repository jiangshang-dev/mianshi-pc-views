<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { walletApi } from '@/api'
import { formatTime } from '@/utils/format'
import type { EarningMe } from '@/types/models'

const router = useRouter()
const data = ref<EarningMe | null>(null)
const loading = ref(true)

const sourceNames: Record<string, string> = {
  ORDER: '订单分成',
  PUBLISH_REWARD: '发布奖励',
  PLATFORM_SHARE: '平台会员分成',
  AD_SHARE: '广告分成',
  ADJUST: '人工调整',
}
const statusNames: Record<string, string> = {
  PENDING: '待结算',
  SETTLED: '已结算',
  CANCELLED: '已撤销',
}

function yuan(fen?: number) {
  return `¥${((fen || 0) / 100).toFixed(2)}`
}

onMounted(async () => {
  try {
    data.value = await walletApi.earnings()
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="earn-page">
    <div class="page-wrap body">
      <button type="button" class="back" @click="router.push('/profile')">← 返回个人中心</button>

      <div class="stats">
        <div class="stat"><span>待结算收益</span><b>{{ yuan(data?.pendingFen) }}</b></div>
        <div class="stat"><span>已结算收益</span><b>{{ yuan(data?.settledFen) }}</b></div>
        <div class="stat tip-card">
          <span>收益规则</span>
          <p>空间会员、单篇购买、平台会员与广告分成按后台配置的比例结算，结算后进入钱包。</p>
        </div>
      </div>

      <div class="panel">
        <div class="hd">
          <h2>收益明细</h2>
          <a-button size="small" @click="router.push('/profile/wallet')">我的钱包</a-button>
        </div>
        <p v-if="loading" class="tip">加载中...</p>
        <p v-else-if="!data?.records?.length" class="tip">暂无收益，发布专栏/视频并被购买或分成后展示</p>
        <div v-else class="rows">
          <div v-for="(row, i) in data?.records || []" :key="i" class="row">
            <span class="name">{{ sourceNames[row.source_type] || row.source_type }}</span>
            <span class="biz">{{ row.biz_type }}</span>
            <span class="gross">订单 {{ yuan(row.gross_fen) }}</span>
            <span class="net">入账 {{ yuan(row.net_fen) }}</span>
            <span class="status" :class="row.status?.toLowerCase()">{{ statusNames[row.status] || row.status }}</span>
            <em>{{ formatTime(row.create_time) }}</em>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.earn-page { background: #f3f5f8; min-height: 70vh; }
.body { padding: 20px 0 48px; }
.back { border: 0; background: transparent; color: #5a6b82; font-size: 13px; cursor: pointer; margin-bottom: 12px; }
.back:hover { color: #1e80ff; }
.stats { display: grid; grid-template-columns: 1fr 1fr 2fr; gap: 12px; }
.stat {
  background: #fff; border: 1px solid #e6ebf2; border-radius: 8px;
  padding: 18px 20px; display: flex; flex-direction: column; gap: 6px;
}
.stat span { font-size: 13px; color: #8492a6; }
.stat b { font-size: 24px; color: #14213d; }
.tip-card p { margin: 0; font-size: 12px; line-height: 1.7; color: #8492a6; }
.panel { margin-top: 16px; background: #fff; border: 1px solid #e6ebf2; border-radius: 8px; padding: 18px 20px; }
.hd { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.hd h2 { margin: 0; font-size: 16px; color: #14213d; }
.tip { color: #94a3b8; font-size: 13px; padding: 12px 0; }
.rows { display: flex; flex-direction: column; }
.row {
  display: flex; align-items: center; gap: 14px; padding: 10px 0;
  border-bottom: 1px solid #f0f3f8; font-size: 13px;
}
.row:last-child { border-bottom: 0; }
.row .name { width: 120px; font-weight: 600; color: #1f2d3d; }
.row .biz { color: #8492a6; width: 150px; }
.row .gross { color: #8492a6; }
.row .net { color: #16a34a; font-weight: 600; }
.row .status { color: #e37318; }
.row .status.settled { color: #16a34a; }
.row em { font-style: normal; margin-left: auto; color: #9aa7b8; }
@media (max-width: 900px) { .stats { grid-template-columns: 1fr; } }
</style>
