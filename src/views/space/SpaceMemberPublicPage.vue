<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { spaceApi } from '@/api'
import { useUserStore } from '@/stores/user'
import { fenText } from '@/utils/format'
import type { SpaceMemberPublic, SpaceMemberPublicPlan } from '@/types/models'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const ownerUserId = computed(() => String(route.params.id || ''))
const info = ref<SpaceMemberPublic | null>(null)
const loading = ref(true)
const subscribing = ref('')

async function load() {
  loading.value = true
  try {
    info.value = await spaceApi.ownerMember(ownerUserId.value)
  } catch (e) {
    message.error((e as Error).message || '加载失败')
  } finally {
    loading.value = false
  }
}

async function subscribe(plan: SpaceMemberPublicPlan) {
  if (!userStore.loggedIn) {
    router.push({ path: '/login', query: { redirect: route.fullPath } })
    return
  }
  subscribing.value = plan.id
  try {
    const order = await spaceApi.createOrder(ownerUserId.value, plan.id)
    if (order.payUrl) {
      router.push(order.payUrl)
    } else {
      message.error('订单创建失败，请稍后重试')
    }
  } catch (e) {
    message.error((e as Error).message || '开通失败')
  } finally {
    subscribing.value = ''
  }
}

onMounted(load)
</script>

<template>
  <div class="space-member-page">
    <a-spin :spinning="loading">
      <div class="sm-hero">
        <h1>{{ info?.spaceName || '博主' }} 的空间会员</h1>
        <p>开通后可阅读 TA 发布的全部空间会员内容，不影响其他博主的内容。</p>
        <p v-if="info?.joined" class="sm-joined">
          你已是会员<template v-if="info?.endTime">，有效期至 {{ info.endTime }}</template>
        </p>
      </div>

      <div v-if="info && info.memberEnabled !== 1" class="sm-empty">博主暂未开启空间会员</div>

      <template v-else>
        <div class="sm-plans">
          <div v-for="plan in info?.plans || []" :key="plan.id" class="sm-plan">
            <div class="sm-name">{{ plan.name }}</div>
            <div v-if="plan.subtitle" class="sm-sub">{{ plan.subtitle }}</div>
            <div class="sm-price">
              <em>{{ fenText(plan.priceFen) }}</em>
              <span v-if="plan.originalPriceFen" class="sm-origin">{{ fenText(plan.originalPriceFen) }}</span>
            </div>
            <div class="sm-days">有效期 {{ plan.durationDays }} 天</div>
            <div v-if="plan.benefits" class="sm-benefits">{{ plan.benefits }}</div>
            <a-button type="primary" block :loading="subscribing === plan.id" @click="subscribe(plan)">
              {{ info?.joined && info?.planId === plan.id ? '续费' : '立即开通' }}
            </a-button>
          </div>
        </div>
      </template>
    </a-spin>
  </div>
</template>

<style scoped>
.space-member-page {
  max-width: 960px;
  margin: 0 auto;
  padding: 28px 20px 48px;
}
.sm-hero {
  padding: 24px;
  border-radius: 14px;
  background: linear-gradient(135deg, #eef5ff, #f8fbff);
  border: 1px solid #e3eefc;
  margin-bottom: 20px;
}
.sm-hero h1 {
  margin: 0 0 8px;
  font-size: 22px;
  color: #14213d;
}
.sm-hero p {
  margin: 0;
  font-size: 13px;
  color: #64748b;
}
.sm-joined {
  margin-top: 10px !important;
  color: #1e80ff !important;
  font-weight: 600;
}
.sm-plans {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 14px;
}
.sm-plan {
  padding: 18px;
  border: 1px solid #e8eef5;
  border-radius: 12px;
  background: #fff;
}
.sm-name {
  font-size: 16px;
  font-weight: 700;
  color: #1f2d3d;
}
.sm-sub {
  margin-top: 4px;
  font-size: 12px;
  color: #94a3b8;
}
.sm-price {
  margin: 12px 0 4px;
  font-size: 13px;
  color: #64748b;
}
.sm-price em {
  font-style: normal;
  font-size: 26px;
  font-weight: 700;
  color: #1e80ff;
}
.sm-price .sm-origin {
  margin-left: 6px;
  font-size: 13px;
  color: #94a3b8;
  text-decoration: line-through;
}
.sm-days {
  font-size: 12px;
  color: #94a3b8;
  margin-bottom: 10px;
}
.sm-benefits {
  min-height: 36px;
  margin-bottom: 12px;
  font-size: 12px;
  color: #475569;
  line-height: 1.6;
  white-space: pre-wrap;
}
.sm-empty {
  padding: 48px 0;
  text-align: center;
  color: #94a3b8;
  border: 1px dashed #e6ebf2;
  border-radius: 12px;
}
.sm-tip {
  margin-top: 16px;
  font-size: 12px;
  color: #94a3b8;
}
</style>
