<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { walletApi } from '@/api'
import { formatTime } from '@/utils/format'
import type { WalletMe } from '@/types/models'

const router = useRouter()
const data = ref<WalletMe | null>(null)
const loading = ref(true)
const open = ref(false)
const submitting = ref(false)
const form = reactive({ amountYuan: undefined as number | undefined, accountName: '', accountNo: '' })

const withdrawStatus: Record<number, string> = {
  0: '待审核',
  1: '待打款',
  2: '已打款',
  3: '已驳回',
  4: '已撤销',
}
const changeTypes: Record<string, string> = {
  INCOME: '收益入账',
  SETTLE: '结算入账',
  WITHDRAW_APPLY: '提现申请',
  WITHDRAW_REJECT: '提现驳回退回',
  WITHDRAW_PAID: '提现打款',
  REFUND_REVERSE: '退款冲回',
  ADJUST: '人工调整',
}

function yuan(fen?: number) {
  return `¥${((fen || 0) / 100).toFixed(2)}`
}

async function load() {
  loading.value = true
  try {
    data.value = await walletApi.me()
  } finally {
    loading.value = false
  }
}

async function submitWithdraw() {
  if (!form.amountYuan || form.amountYuan < 1) return message.warning('提现金额不能低于 1 元')
  if (!form.accountName.trim() || !form.accountNo.trim()) return message.warning('请填写支付宝姓名与账号')
  submitting.value = true
  try {
    await walletApi.withdraw({
      amountFen: Math.round(form.amountYuan * 100),
      accountName: form.accountName.trim(),
      accountNo: form.accountNo.trim(),
    })
    message.success('提现申请已提交，等待运营打款')
    open.value = false
    form.amountYuan = undefined
    await load()
  } catch (e) {
    message.error((e as Error).message)
  } finally {
    submitting.value = false
  }
}

onMounted(load)
</script>

<template>
  <div class="wallet-page">
    <div class="page-wrap body">
      <button type="button" class="back" @click="router.push('/profile')">← 返回个人中心</button>

      <div class="stats">
        <div class="stat main">
          <span>可提现余额</span>
          <b>{{ yuan(data?.availableFen) }}</b>
          <a-button type="primary" @click="open = true">申请提现</a-button>
        </div>
        <div class="stat"><span>待结算</span><b>{{ yuan(data?.pendingFen) }}</b></div>
        <div class="stat"><span>提现中</span><b>{{ yuan(data?.frozenFen) }}</b></div>
        <div class="stat"><span>累计收益</span><b>{{ yuan(data?.totalIncomeFen) }}</b></div>
        <div class="stat"><span>累计提现</span><b>{{ yuan(data?.totalWithdrawFen) }}</b></div>
      </div>

      <div class="panel">
        <div class="hd">
          <h2>钱包流水</h2>
          <a-button size="small" @click="router.push('/profile/earnings')">查看创作收益</a-button>
        </div>
        <p v-if="loading" class="tip">加载中...</p>
        <p v-else-if="!data?.ledger?.length" class="tip">暂无流水，创作收益结算后会展示在这里</p>
        <div v-else class="rows">
          <div v-for="(row, i) in data?.ledger || []" :key="i" class="row">
            <span class="name">{{ changeTypes[row.change_type] || row.change_type }}</span>
            <span class="remark">{{ row.remark }}</span>
            <span class="amount" :class="{ minus: row.amount_fen < 0 }">
              {{ row.amount_fen >= 0 ? '+' : '' }}{{ yuan(row.amount_fen) }}
            </span>
            <em>{{ formatTime(row.create_time) }}</em>
          </div>
        </div>
      </div>

      <div class="panel">
        <div class="hd"><h2>提现记录</h2></div>
        <p v-if="!data?.withdraws?.length" class="tip">暂无提现记录</p>
        <div v-else class="rows">
          <div v-for="row in data?.withdraws || []" :key="row.id" class="row">
            <span class="name">{{ yuan(row.amount_fen) }}</span>
            <span class="remark">{{ row.account_type }} · {{ row.account_name }}</span>
            <span class="status">{{ withdrawStatus[row.status] || row.status }}</span>
            <em>{{ formatTime(row.create_time) }}</em>
          </div>
        </div>
      </div>
    </div>

    <a-modal v-model:open="open" title="申请提现" ok-text="提交申请" :confirm-loading="submitting" @ok="submitWithdraw">
      <a-form layout="vertical">
        <a-form-item label="提现金额（元）" required>
          <a-input-number v-model:value="form.amountYuan" :min="1" :precision="2" style="width: 100%" />
        </a-form-item>
        <a-form-item label="支付宝姓名" required>
          <a-input v-model:value="form.accountName" placeholder="收款人真实姓名" />
        </a-form-item>
        <a-form-item label="支付宝账号" required>
          <a-input v-model:value="form.accountNo" placeholder="手机号或邮箱" />
        </a-form-item>
      </a-form>
      <p class="modal-tip">首期提现由运营人工转账到支付宝，提交后在后台审核与打款。</p>
    </a-modal>
  </div>
</template>

<style scoped>
.wallet-page { background: #f3f5f8; min-height: 70vh; }
.body { padding: 20px 0 48px; }
.back {
  border: 0; background: transparent; color: #5a6b82; font-size: 13px;
  cursor: pointer; margin-bottom: 12px;
}
.back:hover { color: #1e80ff; }
.stats {
  display: grid;
  grid-template-columns: 2fr repeat(4, 1fr);
  gap: 12px;
}
.stat {
  background: #fff; border: 1px solid #e6ebf2; border-radius: 8px;
  padding: 18px 20px; display: flex; flex-direction: column; gap: 6px;
}
.stat span { font-size: 13px; color: #8492a6; }
.stat b { font-size: 22px; color: #14213d; }
.stat.main { background: linear-gradient(135deg, #eef6ff, #fff); }
.stat.main b { color: #1e80ff; font-size: 28px; }
.stat.main :deep(.ant-btn) { align-self: flex-start; margin-top: 4px; }
.panel {
  margin-top: 16px; background: #fff; border: 1px solid #e6ebf2;
  border-radius: 8px; padding: 18px 20px;
}
.hd { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.hd h2 { margin: 0; font-size: 16px; color: #14213d; }
.tip { color: #94a3b8; font-size: 13px; padding: 12px 0; }
.rows { display: flex; flex-direction: column; }
.row {
  display: flex; align-items: center; gap: 14px;
  padding: 10px 0; border-bottom: 1px solid #f0f3f8; font-size: 13px;
}
.row:last-child { border-bottom: 0; }
.row .name { width: 130px; color: #1f2d3d; font-weight: 600; }
.row .remark { flex: 1; min-width: 0; color: #8492a6; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.row .amount { color: #16a34a; font-weight: 600; }
.row .amount.minus { color: #dc2626; }
.row .status { color: #1e80ff; }
.row em { font-style: normal; color: #9aa7b8; flex-shrink: 0; }
.modal-tip { margin: 8px 0 0; color: #94a3b8; font-size: 12px; }
@media (max-width: 1100px) {
  .stats { grid-template-columns: repeat(2, 1fr); }
  .stat.main { grid-column: span 2; }
}
</style>
