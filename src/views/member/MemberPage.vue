<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import {
  BookOutlined,
  CheckOutlined,
  CrownFilled,
  FileTextOutlined,
  FolderOpenOutlined,
  GiftOutlined,
  ReadOutlined,
  RobotOutlined,
  ThunderboltOutlined,
  StarFilled,
} from '@ant-design/icons-vue'
import { memberApi } from '@/api'
import { useUserStore } from '@/stores/user'
import { formatExpireDateTime, memberExpireLabel } from '@/utils/format'
import type { MemberMe, MemberPlan } from '@/types/models'

const router = useRouter()
const userStore = useUserStore()

const loading = ref(true)
const paying = ref(false)
const me = ref<MemberMe | null>(null)
const plans = ref<MemberPlan[]>([])
const selectedPlanId = ref('')
const payChannel = ref<'alipay' | 'apple_pay'>('alipay')
const payOpen = ref(false)
const successOpen = ref(false)

const perkBrief = [
  { title: '海量优质内容', desc: '题库 · 图书 · 专栏', color: '#7c3aed', icon: CrownFilled },
  { title: '专属会员权益', desc: '高效学习 · 快速提升', color: '#1677ff', icon: ThunderboltOutlined },
  { title: 'AI 特色功能', desc: '模拟面试 · 智能解析', color: '#6366f1', icon: RobotOutlined },
  { title: '更多专属福利', desc: '优惠活动 · 优先体验', color: '#f59e0b', icon: GiftOutlined },
]

const benefitGrid = [
  { title: '海量题库', desc: '无限刷题', color: '#1677ff', icon: FileTextOutlined },
  { title: '技术图书', desc: '免费阅读', color: '#10b981', icon: BookOutlined },
  { title: '精选专栏', desc: '畅享专栏', color: '#f97316', icon: ReadOutlined },
  { title: 'AI 模拟面试', desc: '智能评估', color: '#3b82f6', icon: RobotOutlined },
  { title: '专属学习资料', desc: '持续更新', color: '#0ea5e9', icon: FolderOpenOutlined },
  { title: '会员专属活动', desc: '优先参与', color: '#ef4444', icon: GiftOutlined },
]

const compareRows = [
  { name: '面试题库', free: '每日10道', vip: '无限刷题' },
  { name: '技术图书', free: '部分免费', vip: '全部免费' },
  { name: '精选专栏', free: '部分试读', vip: '全部解锁' },
  { name: 'AI模拟面试', free: '—', vip: '无限使用' },
  { name: '专属学习资料', free: '—', vip: '全部免费' },
  { name: '会员专属活动', free: '—', vip: '优先参与' },
  { name: '专属客服', free: '—', vip: '专属客服支持' },
]

const reviews = [
  {
    name: '程序员阿杰',
    role: '后端开发工程师',
    text: '会员的题库和专栏质量很高，帮我系统地梳理了知识体系，最后成功拿到了大厂 Offer！',
  },
  {
    name: '前端小鱼',
    role: '前端开发工程师',
    text: '技术图书和专栏内容非常全面，AI 模拟面试也很有帮助，让我在面试中更加自信！',
  },
  {
    name: 'Java小白',
    role: 'Java开发工程师',
    text: '开通会员后，学习效率提升了很多，特别是专属资料和实战项目，对我的成长帮助很大！',
  },
]

const faqs = [
  {
    q: '会员可以使用哪些功能？',
    a: '会员可无限刷题、免费阅读技术图书、畅学精选专栏，并解锁 AI 模拟面试与专属学习资料等权益。',
  },
  {
    q: '购买后可以退款吗？',
    a: '虚拟会员服务一经开通一般不支持退款。如遇重复扣款等异常，请联系客服协助处理。',
  },
  {
    q: '支持哪些支付方式？',
    a: 'PC 端当前支持支付宝与 Apple Pay（需设备与浏览器支持）。支付能力与项目现有会员下单接口一致。',
  },
  {
    q: '会员到期后，数据会丢失吗？',
    a: '不会。学习记录、收藏与进度会保留；到期后仅会员专属权益与额度恢复为普通用户规则。',
  },
]

const selectedPlan = computed(() => plans.value.find((p) => p.id === selectedPlanId.value) || null)

const isMember = computed(() => Boolean(me.value?.member))
const isLifetime = computed(() => Boolean(me.value?.lifetime))

const heroTitle = computed(() => {
  if (!isMember.value) return '成为码上Offer会员'
  if (isLifetime.value) return '终身会员'
  return `当前会员：${me.value?.planName || '会员'}`
})

const heroHighlight = computed(() => {
  if (!isMember.value) return '解锁更多'
  return ''
})

const heroSub = computed(() => {
  if (!isMember.value) return '优质内容，助你拿下心仪 Offer'
  return memberExpireLabel(me.value) || '会员权益生效中'
})

const actionLabel = computed(() => {
  if (!userStore.loggedIn) return '立即开通'
  if (isLifetime.value) return '已是终身会员'
  if (isMember.value) return '续费 / 升级'
  return '立即开通'
})

const saveFen = computed(() => {
  const p = selectedPlan.value
  if (!p) return 0
  return Math.max(0, (p.originalPriceFen || 0) - (p.priceFen || 0))
})

const durationText = computed(() => {
  const p = selectedPlan.value
  if (!p) return '—'
  if (!p.durationDays || p.durationDays <= 0 || /life|终身/i.test(p.code || p.name || '')) return '永久'
  if (p.durationDays % 30 === 0) {
    const m = p.durationDays / 30
    return m >= 12 ? `${m / 12}年` : `${m}个月`
  }
  return `${p.durationDays}天`
})

function fenYuan(fen?: number) {
  return `¥${((Number(fen) || 0) / 100).toFixed(2)}`
}

function fenYuanFixed(fen?: number) {
  return fenYuan(fen)
}

function normalizePlans(raw: MemberPlan[] | null | undefined): MemberPlan[] {
  if (!Array.isArray(raw)) return []
  return raw
    .filter((p) => p && p.id)
    .map((p) => ({
      id: String(p.id),
      code: p.code || '',
      name: p.name || '会员套餐',
      subtitle: p.subtitle || '',
      durationDays: Number(p.durationDays) || 0,
      priceFen: Number(p.priceFen) || 0,
      originalPriceFen: Number(p.originalPriceFen) || 0,
      iapProductId: p.iapProductId || '',
      iapType: p.iapType || '',
    }))
}

function isRecommended(plan: MemberPlan) {
  // 与 App MemberPage.isHot 一致
  return plan.code === 'member_year' || plan.code === 'member_quarter'
}

function planSubtitle(plan: MemberPlan) {
  if (plan.subtitle) return plan.subtitle
  if (isRecommended(plan)) return '性价比之选，学习更高效'
  if (/year|年/i.test(`${plan.code}${plan.name}`)) return '超值优惠，畅学一年'
  if (/life|终身|永久/i.test(`${plan.code}${plan.name}`)) return '一次开通，终身受益'
  return '灵活开通，随时升级'
}

function planUnit(plan: MemberPlan) {
  if (!plan.durationDays || plan.durationDays <= 0 || /life|终身|永久/i.test(`${plan.code}${plan.name}`)) return ''
  if (plan.durationDays >= 360) return '/年'
  if (plan.durationDays >= 80) return '/季'
  return '/月'
}

function planSave(plan: MemberPlan) {
  return Math.max(0, (plan.originalPriceFen || 0) - (plan.priceFen || 0))
}

function canBuyPlan(_plan: MemberPlan) {
  if (isLifetime.value) return false
  return true
}

/**
 * 与 App MemberPage.bootstrap / MemberRepository 对齐：
 * 1) 始终请求 GET /api/member/plans 拉上架套餐
 * 2) 登录后再请求 GET /api/member/me；若 me.plans 非空则优先生效（同 App）
 */
async function load() {
  loading.value = true
  try {
    const list = await memberApi.plans()
    plans.value = normalizePlans(list)

    if (userStore.loggedIn) {
      try {
        const snap = await memberApi.me()
        me.value = snap
        userStore.member = snap
        if (snap?.plans?.length) {
          plans.value = normalizePlans(snap.plans)
        }
      } catch {
        me.value = null
      }
    } else {
      me.value = null
    }

    if (!plans.value.length) {
      message.warning('暂无上架会员套餐')
    }

    if (!selectedPlanId.value && plans.value.length) {
      selectedPlanId.value = plans.value.find((p) => isRecommended(p))?.id || plans.value[0].id
    } else if (selectedPlanId.value && !plans.value.some((p) => p.id === selectedPlanId.value)) {
      selectedPlanId.value = plans.value.find((p) => isRecommended(p))?.id || plans.value[0]?.id || ''
    }
  } catch (e) {
    plans.value = []
    message.error((e as Error).message || '加载会员套餐失败')
  } finally {
    loading.value = false
  }
}

function ensureLogin() {
  if (userStore.loggedIn) return true
  router.push({ path: '/login', query: { redirect: '/member' } })
  return false
}

function openPay(plan?: MemberPlan) {
  if (!ensureLogin()) return
  if (isLifetime.value) {
    message.info('您已是终身会员')
    return
  }
  if (plan) selectedPlanId.value = plan.id
  if (!selectedPlan.value) {
    message.warning('请选择套餐')
    return
  }
  if (me.value?.memberEnabled === false) {
    message.warning('会员功能暂未开放')
    return
  }
  payChannel.value = 'alipay'
  payOpen.value = true
}

async function confirmPay() {
  if (!selectedPlan.value) return
  paying.value = true
  try {
    if (payChannel.value === 'alipay') {
      const order = await memberApi.createOrder(selectedPlan.value.id, 'alipay')
      payOpen.value = false
      const url = `${window.location.origin}/member/pay?orderId=${encodeURIComponent(order.orderId)}`
      window.open(url, '_blank', 'noopener,noreferrer')
      message.success('已打开支付宝扫码支付页')
      return
    }
    // 预留：Apple Pay / 微信等其它渠道
    message.info('当前仅支持支付宝扫码，其它支付方式即将上线')
  } catch (e) {
    message.error((e as Error).message || '创建支付单失败，请稍后重试')
  } finally {
    paying.value = false
  }
}

function goLearn() {
  successOpen.value = false
  router.push('/')
}

onMounted(() => {
  void load()
})
</script>

<template>
  <div class="member-page">
    <section class="hero">
      <div class="page-wrap hero-inner">
        <div class="hero-left">
          <h1>{{ heroTitle }}</h1>
          <p class="lead">
            <template v-if="!isMember">
              <span class="hl">{{ heroHighlight }}</span>{{ heroSub }}
            </template>
            <template v-else>{{ heroSub }}</template>
          </p>
          <p class="tagline">更系统的学习资源 · 更高效的面试准备 · 更专业的技术成长</p>
          <div class="briefs">
            <div v-for="item in perkBrief" :key="item.title" class="brief">
              <i :style="{ background: `${item.color}18`, color: item.color }">
                <component :is="item.icon" />
              </i>
              <div>
                <strong>{{ item.title }}</strong>
                <span>{{ item.desc }}</span>
              </div>
            </div>
          </div>
        </div>
        <div class="hero-right">
          <img src="/images/member-hero.png" alt="码上Offer 会员" />
        </div>
      </div>
    </section>

    <div class="page-wrap body">
      <a-spin :spinning="loading">
        <section class="plans-block">
          <div class="plans-main">
            <h2>选择适合你的会员套餐</h2>
            <div class="plan-grid">
              <article
                v-for="plan in plans"
                :key="plan.id"
                class="plan"
                :class="{ active: selectedPlanId === plan.id, hot: isRecommended(plan) }"
                @click="selectedPlanId = plan.id"
              >
                <span v-if="isRecommended(plan)" class="rec">推荐</span>
                <h3>{{ plan.name }}</h3>
                <p class="sub">{{ planSubtitle(plan) }}</p>
                <div class="price">
                  <b>{{ fenYuan(plan.priceFen) }}</b>
                  <em v-if="planUnit(plan)">{{ planUnit(plan) }}</em>
                </div>
                <div v-if="planSave(plan) > 0" class="save-row">
                  <s>{{ fenYuan(plan.originalPriceFen) }}</s>
                  <span>立省 {{ fenYuan(planSave(plan)) }}</span>
                </div>
                <button
                  type="button"
                  class="buy"
                  :disabled="isLifetime || !canBuyPlan(plan)"
                  @click.stop="openPay(plan)"
                >
                  {{ isLifetime ? '已开通' : isMember ? '续费 / 升级' : '立即开通' }}
                </button>
              </article>
            </div>
            <div v-if="!plans.length && !loading" class="empty">暂无可购套餐</div>
          </div>

          <aside class="benefit-card">
            <header>
              <h3>会员专属权益</h3>
              <a href="#compare">查看全部权益 ></a>
            </header>
            <div class="benefit-grid">
              <div v-for="item in benefitGrid" :key="item.title" class="benefit">
                <i :style="{ background: `${item.color}18`, color: item.color }">
                  <component :is="item.icon" />
                </i>
                <strong>{{ item.title }}</strong>
                <span>{{ item.desc }}</span>
              </div>
            </div>
          </aside>
        </section>

        <section id="compare" class="mid-block">
          <div class="compare-card">
            <h2>会员权益对比</h2>
            <table>
              <thead>
                <tr>
                  <th>功能权益</th>
                  <th>免费用户</th>
                  <th class="vip-col">会员用户</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in compareRows" :key="row.name">
                  <td>{{ row.name }}</td>
                  <td>{{ row.free }}</td>
                  <td class="vip-col">
                    <span class="vip-cell"><CheckOutlined /> {{ row.vip }}</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="review-card">
            <h2>他们已经加入，开启了更高效的学习之旅</h2>
            <div class="reviews">
              <article v-for="item in reviews" :key="item.name" class="review">
                <div class="who">
                  <a-avatar :size="40" style="background: #1677ff">{{ item.name.slice(-1) }}</a-avatar>
                  <div>
                    <strong>{{ item.name }}</strong>
                    <span>{{ item.role }}</span>
                  </div>
                </div>
                <p>“{{ item.text }}”</p>
                <div class="stars">
                  <StarFilled v-for="n in 5" :key="n" />
                </div>
              </article>
            </div>
          </div>
        </section>

        <section class="faq-card">
          <h2>常见问题</h2>
          <a-collapse ghost>
            <a-collapse-panel v-for="(item, idx) in faqs" :key="idx" :header="item.q">
              <p>{{ item.a }}</p>
            </a-collapse-panel>
          </a-collapse>
        </section>

        <section class="cta">
          <div class="cta-illu">🎁</div>
          <div class="cta-text">
            <h3>现在加入会员，开启你的技术成长加速之旅！</h3>
            <p>更好的自己，从每一次学习开始</p>
          </div>
          <button type="button" :disabled="isLifetime" @click="openPay()">
            {{ actionLabel }}
          </button>
        </section>
      </a-spin>
    </div>

    <a-modal
      v-model:open="payOpen"
      title="确认开通会员"
      :confirm-loading="paying"
      :ok-text="`去支付宝支付 ${fenYuanFixed(selectedPlan?.priceFen)}`"
      cancel-text="取消"
      @ok="confirmPay"
    >
      <div v-if="selectedPlan" class="pay-box">
        <div class="row"><span>会员套餐</span><b>{{ selectedPlan.name }}</b></div>
        <div class="row"><span>会员时长</span><b>{{ durationText }}</b></div>
        <div class="row"><span>支付金额</span><b class="blue">{{ fenYuanFixed(selectedPlan.priceFen) }}</b></div>
        <div v-if="saveFen > 0" class="row"><span>原价</span><b>{{ fenYuanFixed(selectedPlan.originalPriceFen) }}</b></div>
        <div v-if="saveFen > 0" class="row"><span>优惠</span><b>{{ fenYuanFixed(saveFen) }}</b></div>
        <div class="channels">
          <label :class="{ active: payChannel === 'alipay' }">
            <input v-model="payChannel" type="radio" value="alipay" />
            支付宝扫码
          </label>
          <label class="disabled" title="即将支持">
            <input type="radio" value="wechat" disabled />
            微信支付（即将支持）
          </label>
          <label class="disabled" title="即将支持">
            <input type="radio" value="apple_pay" disabled />
            Apple Pay（即将支持）
          </label>
        </div>
        <p class="pay-hint">确认后将新开页面展示支付宝收款二维码</p>
      </div>
    </a-modal>

    <a-modal v-model:open="successOpen" title="开通成功" :footer="null">
      <div class="ok-box">
        <p>恭喜你成为码上Offer会员！</p>
        <div class="row"><span>当前套餐</span><b>{{ me?.planName || selectedPlan?.name }}</b></div>
        <div class="row">
          <span>有效期</span>
          <b>{{ isLifetime ? '永久有效' : formatExpireDateTime(me?.expireTime) || '—' }}</b>
        </div>
        <button type="button" class="ok-btn" @click="goLearn">开始学习</button>
      </div>
    </a-modal>
  </div>
</template>

<style scoped lang="scss">
.member-page {
  background: #f5f8fc;
  padding-bottom: 48px;
}
.hero {
  min-height: 280px;
  background: linear-gradient(180deg, #eaf5ff 0%, #f7fbff 55%, #ffffff 100%);
  border-bottom: 1px solid #eef2f7;
}
.hero-inner {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(280px, 0.9fr);
  gap: 24px;
  align-items: center;
  padding-top: 28px;
  padding-bottom: 20px;
}
.hero-left h1 {
  margin: 0;
  font-size: 40px;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.2;
}
.lead {
  margin: 12px 0 0;
  font-size: 22px;
  font-weight: 700;
  color: #0f172a;
  .hl {
    color: #1677ff;
  }
}
.tagline {
  margin: 10px 0 0;
  color: #64748b;
  font-size: 16px;
}
.briefs {
  margin-top: 22px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px 18px;
}
.brief {
  display: flex;
  gap: 10px;
  align-items: center;
  i {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    flex-shrink: 0;
  }
  strong {
    display: block;
    color: #0f172a;
    font-size: 14px;
  }
  span {
    color: #94a3b8;
    font-size: 12px;
  }
}
.hero-right {
  display: flex;
  justify-content: center;
  img {
    width: min(460px, 100%);
    height: auto;
    object-fit: contain;
    filter: drop-shadow(0 18px 40px rgba(22, 119, 255, 0.18));
  }
}
.body {
  padding-top: 28px;
}
.plans-block {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  gap: 20px;
  align-items: start;
  margin-bottom: 28px;
}
.plans-main h2,
.compare-card h2,
.review-card h2,
.faq-card h2 {
  margin: 0 0 16px;
  font-size: 22px;
  color: #0f172a;
}
.plan-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}
.plan {
  position: relative;
  min-height: 200px;
  background: #fff;
  border: 1px solid #e8eef5;
  border-radius: 16px;
  padding: 18px 16px 16px;
  cursor: pointer;
  transition: 0.15s ease;
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.04);
  &.active,
  &.hot.active {
    border: 2px solid #1677ff;
    background: #f8fbff;
    box-shadow: 0 10px 28px rgba(22, 119, 255, 0.12);
    .buy {
      background: linear-gradient(135deg, #1677ff, #3b82f6);
      color: #fff;
    }
  }
  h3 {
    margin: 0;
    font-size: 18px;
    color: #0f172a;
  }
  .sub {
    margin: 8px 0 14px;
    color: #64748b;
    font-size: 13px;
    min-height: 36px;
  }
}
.rec {
  position: absolute;
  top: 12px;
  right: 12px;
  background: #ff4d4f;
  color: #fff;
  font-size: 12px;
  border-radius: 999px;
  padding: 2px 8px;
}
.price {
  display: flex;
  align-items: baseline;
  gap: 4px;
  b {
    font-size: 30px;
    color: #0f172a;
  }
  em {
    font-style: normal;
    color: #94a3b8;
    font-size: 13px;
  }
}
.save-row {
  margin-top: 6px;
  display: flex;
  align-items: center;
  gap: 8px;
  s {
    color: #94a3b8;
    font-size: 13px;
  }
  span {
    background: #fff1f0;
    color: #ff4d4f;
    border-radius: 6px;
    padding: 1px 6px;
    font-size: 12px;
  }
}
.buy {
  margin-top: 14px;
  width: 100%;
  height: 40px;
  border: 0;
  border-radius: 10px;
  background: #eaf3ff;
  color: #1677ff;
  font-weight: 600;
  cursor: pointer;
  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
}
.benefit-card,
.compare-card,
.review-card,
.faq-card {
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.05);
  padding: 20px;
}
.benefit-card header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
  h3 {
    margin: 0;
    font-size: 16px;
    color: #0f172a;
  }
  a {
    color: #1677ff;
    font-size: 13px;
  }
}
.benefit-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px 10px;
}
.benefit {
  i {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    margin-bottom: 6px;
  }
  strong {
    display: block;
    font-size: 13px;
    color: #0f172a;
  }
  span {
    color: #94a3b8;
    font-size: 12px;
  }
}
.mid-block {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  gap: 20px;
  margin-bottom: 28px;
}
table {
  width: 100%;
  border-collapse: collapse;
  th,
  td {
    padding: 12px 10px;
    border-bottom: 1px solid #eef2f7;
    text-align: left;
    font-size: 13px;
    color: #64748b;
  }
  th {
    color: #0f172a;
    font-weight: 600;
  }
  .vip-col {
    background: #f8fbff;
    color: #1677ff;
  }
  .vip-cell {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
}
.reviews {
  display: grid;
  gap: 12px;
}
.review {
  border-radius: 14px;
  background: #f8fafc;
  padding: 14px;
  .who {
    display: flex;
    gap: 10px;
    align-items: center;
    strong {
      display: block;
      color: #0f172a;
    }
    span {
      color: #94a3b8;
      font-size: 12px;
    }
  }
  p {
    margin: 10px 0;
    color: #475569;
    font-size: 13px;
    line-height: 1.6;
  }
  .stars {
    color: #fbbf24;
    display: flex;
    gap: 2px;
  }
}
.faq-card {
  margin-bottom: 28px;
  :deep(.ant-collapse-header) {
    font-weight: 600;
    color: #0f172a !important;
  }
  p {
    margin: 0;
    color: #64748b;
    line-height: 1.7;
  }
}
.cta {
  height: 100px;
  border-radius: 18px;
  padding: 0 24px;
  display: flex;
  align-items: center;
  gap: 18px;
  background: linear-gradient(135deg, #1677ff, #286eff);
  color: #fff;
  .cta-illu {
    font-size: 40px;
  }
  .cta-text {
    flex: 1;
    h3 {
      margin: 0;
      font-size: 20px;
    }
    p {
      margin: 4px 0 0;
      opacity: 0.9;
      font-size: 13px;
    }
  }
  button {
    height: 44px;
    padding: 0 22px;
    border: 0;
    border-radius: 12px;
    background: #fff;
    color: #1677ff;
    font-weight: 700;
    cursor: pointer;
    &:disabled {
      opacity: 0.7;
      cursor: not-allowed;
    }
  }
}
.pay-box,
.ok-box {
  .row {
    display: flex;
    justify-content: space-between;
    padding: 8px 0;
    color: #64748b;
    b {
      color: #0f172a;
    }
    .blue {
      color: #1677ff;
    }
  }
}
.channels {
  margin-top: 14px;
  display: grid;
  gap: 10px;
  label {
    display: flex;
    align-items: center;
    gap: 8px;
    border: 1px solid #e8eef5;
    border-radius: 10px;
    padding: 10px 12px;
    cursor: pointer;
    &.active {
      border-color: #1677ff;
      background: #f8fbff;
    }
    &.disabled {
      opacity: 0.55;
      cursor: not-allowed;
      color: #94a3b8;
    }
  }
}
.pay-hint {
  margin: 12px 0 0;
  font-size: 12px;
  color: #94a3b8;
}
.ok-box {
  text-align: left;
  p {
    margin: 0 0 12px;
    color: #0f172a;
    font-weight: 600;
  }
}
.ok-btn {
  margin-top: 16px;
  width: 100%;
  height: 42px;
  border: 0;
  border-radius: 10px;
  background: #1677ff;
  color: #fff;
  font-weight: 600;
  cursor: pointer;
}
.empty {
  color: #94a3b8;
  padding: 24px 0;
}
@media (max-width: 1200px) {
  .plan-grid {
    gap: 10px;
  }
}
@media (max-width: 1000px) {
  .hero-inner,
  .plans-block,
  .mid-block {
    grid-template-columns: 1fr;
  }
  .hero-right {
    order: -1;
  }
  .plan-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .benefit-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
@media (max-width: 640px) {
  .hero-left h1 {
    font-size: 30px;
  }
  .briefs,
  .plan-grid,
  .benefit-grid {
    grid-template-columns: 1fr;
  }
  .cta {
    height: auto;
    padding: 18px;
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
