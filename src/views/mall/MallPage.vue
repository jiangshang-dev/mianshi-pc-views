<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import MallItemCard from '@/components/ui/MallItemCard.vue'
import TagPill from '@/components/ui/TagPill.vue'
import { mallApi, pointsApi } from '@/api'
import { useUserStore } from '@/stores/user'
import { fileUrl, numText, pointsText } from '@/utils/format'
import { mockProducts } from '@/mock/pc'
import type { MallCategory, MallProduct, PointsMe } from '@/types/models'

const router = useRouter()
const userStore = useUserStore()
const products = ref<MallProduct[]>([])
const categories = ref<MallCategory[]>([])
const pointsMe = ref<PointsMe>({})
const checking = ref(false)
const tab = ref('')

const tasks = [
  { title: '每日签到', points: 10, to: 'checkin' },
  { title: '完成题库练习', points: 20, to: '/question-bank' },
  { title: '发布专栏', points: 50, to: '/blog/compose' },
  { title: '广场互动', points: 10, to: '/square' },
]

const filtered = computed(() => (tab.value ? products.value.filter((p) => p.categoryId === tab.value) : products.value))
const displayPoints = computed(() => (userStore.loggedIn ? userStore.points || pointsMe.value.points || 0 : 0))
const level = computed(() => {
  const p = displayPoints.value
  if (p >= 8000) return { lv: 5, next: 12000, from: 8000, name: '资深码农' }
  if (p >= 2500) return { lv: 4, next: 3000, from: 1800, name: '进阶码农' }
  if (p >= 2000) return { lv: 3, next: 4000, from: 2000, name: '成长码农' }
  if (p >= 800) return { lv: 2, next: 2000, from: 800, name: '初级码农' }
  return { lv: 1, next: 800, from: 0, name: '新人码农' }
})
const progress = computed(() => {
  const span = level.value.next - level.value.from
  return Math.min(100, Math.round(((displayPoints.value - level.value.from) / span) * 100))
})
const streakText = computed(() => {
  if (!userStore.loggedIn) return '登录后查看签到'
  return userStore.todayChecked
    ? `今日已签到 · 连续 ${userStore.streak || 0} 天`
    : `今日未签到 · 连续 ${userStore.streak || 0} 天`
})

function productIcon(p: MallProduct) {
  if ((p.memberDays || 0) > 0 || /会员|VIP/i.test(p.name || '')) return '👑'
  if (/面试|AI/.test(p.name || '')) return '🤖'
  if (p.goodsType === 'pan' || /资料/.test(p.name || '')) return '📁'
  if (p.goodsType === 'physical') return '🎁'
  return '📘'
}

function needLogin(path?: string) {
  if (userStore.loggedIn) {
    if (path) router.push(path)
    return true
  }
  router.push({ path: '/login', query: { redirect: path || '/points-mall' } })
  return false
}

async function checkin() {
  if (!needLogin()) return
  checking.value = true
  try {
    const r = await pointsApi.checkin()
    if (r.already) message.info('今天已经签到过了')
    else message.success(`签到成功，+${r.awarded || 0} 积分`)
    await userStore.refreshExtras()
    pointsMe.value = await pointsApi.me().catch(() => pointsMe.value)
  } catch (e) {
    message.error((e as Error).message)
  } finally {
    checking.value = false
  }
}

function goTask(to: string) {
  if (to === 'checkin') void checkin()
  else if (!userStore.loggedIn && (to === '/blog/compose')) needLogin(to)
  else router.push(to)
}

onMounted(async () => {
  products.value = await mallApi.products().catch(() => [])
  if (!products.value.length) products.value = mockProducts
  categories.value = await mallApi.categories().catch(() => [])
  if (userStore.loggedIn) {
    await userStore.refreshExtras()
    pointsMe.value = await pointsApi.me().catch(() => ({}))
  }
})
</script>

<template>
  <div>
    <div class="page-wrap">
      <div class="toolbar">
        <div class="tabs">
          <TagPill :active="tab === ''" @click="tab = ''">全部</TagPill>
          <TagPill
            v-for="c in categories"
            :key="c.id"
            :active="tab === c.id"
            @click="tab = c.id || ''"
          >
            {{ c.name }}
          </TagPill>
        </div>
        <div class="actions">
          <button class="btn-secondary btn-sm" type="button" @click="needLogin('/mall/orders')">兑换记录</button>
          <button
            class="btn-primary btn-sm"
            type="button"
            :disabled="checking || (userStore.loggedIn && userStore.todayChecked)"
            @click="checkin"
          >
            {{ userStore.loggedIn && userStore.todayChecked ? '已签到' : '签到领积分' }}
          </button>
        </div>
      </div>

      <div class="layout">
        <section class="main">
          <div class="sec-hd">
            <b>热门兑换</b>
            <span class="hint">做任务赚积分，兑换会员、资料与服务</span>
          </div>
          <div class="grid">
            <MallItemCard
              v-for="item in filtered"
              :key="item.id"
              :cover="fileUrl(item.coverUrl)"
              :icon="productIcon(item)"
              :title="item.name || '商品'"
              :desc="item.subtitle || item.categoryName"
              :price="pointsText(item.effectivePointsPrice ?? item.pointsPrice)"
              @click="router.push(item.id.startsWith('mock-') ? '/points-mall' : `/mall/product/${item.id}`)"
            />
            <div v-if="!filtered.length" class="empty">暂无商品</div>
          </div>
        </section>

        <aside class="side">
          <div class="ms-card pane points">
            <div class="label">我的积分</div>
            <div class="big">{{ userStore.loggedIn ? numText(displayPoints) : '--' }}</div>
            <div class="lv">Lv.{{ level.lv }} {{ level.name }}</div>
            <div class="bar"><i :style="{ width: (userStore.loggedIn ? progress : 0) + '%' }"></i></div>
            <p v-if="userStore.loggedIn">距离 Lv.{{ level.lv + 1 }} 还需 {{ Math.max(0, level.next - displayPoints) }} 积分</p>
            <p v-else>登录后查看积分与成长进度</p>
            <div class="check" :class="{ muted: !userStore.loggedIn || !userStore.todayChecked }">{{ streakText }}</div>
          </div>

          <div class="ms-card pane">
            <b>赚积分</b>
            <div v-for="item in tasks" :key="item.title" class="task">
              <div>
                <span>{{ item.title }}</span>
                <em>+{{ item.points }}</em>
              </div>
              <button class="btn-secondary btn-sm" type="button" @click="goTask(item.to)">去完成</button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>

<style scoped>
.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 20px 0 12px;
  flex-wrap: wrap;
}
.tabs { display: flex; flex-wrap: wrap; gap: 8px; }
.actions { display: flex; gap: 10px; flex-shrink: 0; }
.layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  gap: 20px;
  align-items: start;
  padding-bottom: 40px;
}
.sec-hd {
  display: flex;
  align-items: baseline;
  gap: 12px;
  margin-bottom: 14px;
}
.sec-hd b { font-size: 18px; font-weight: 700; }
.hint { font-size: 13px; color: var(--text-muted); }
.grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}
.grid .empty {
  grid-column: 1 / -1;
  padding: 48px 0;
  text-align: center;
  color: var(--text-muted);
}
.side { display: flex; flex-direction: column; gap: 14px; position: sticky; top: 80px; }
.pane { padding: 18px 18px 14px; }
.pane > b { display: block; margin-bottom: 10px; font-size: 15px; font-weight: 650; }
.points .label { font-size: 13px; color: var(--text-muted); }
.big {
  margin-top: 4px;
  font-size: 36px;
  font-weight: 700;
  color: var(--orange);
  line-height: 1.15;
}
.lv { margin: 6px 0 10px; font-size: 13px; font-weight: 600; color: var(--text-secondary); }
.bar {
  height: 6px;
  background: #F2F3F5;
  border-radius: 8px;
  overflow: hidden;
}
.bar i { display: block; height: 100%; background: var(--primary); }
.points p { margin: 8px 0 0; font-size: 12px; color: var(--text-muted); }
.check {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--line);
  color: #16A34A;
  font-size: 13px;
}
.check.muted { color: var(--text-muted); }
.task {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 0;
  border-bottom: 1px solid var(--line);
  font-size: 13px;
}
.task:last-child { border-bottom: 0; }
.task em {
  margin-left: 8px;
  color: var(--orange);
  font-style: normal;
  font-weight: 600;
}
.task button { height: 28px; padding: 0 10px; flex-shrink: 0; }
@media (max-width: 1100px) {
  .grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (max-width: 900px) {
  .layout { grid-template-columns: 1fr; }
  .side { position: static; }
  .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
</style>
