<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { blogApi, pointsApi, profileApi, uploadFile } from '@/api'
import { useUserStore } from '@/stores/user'
import { blogStatusLabel, fileUrl, formatTime, memberExpireLabel } from '@/utils/format'
import type { BlogArticle, PointsMe, UserInfo } from '@/types/models'

const router = useRouter()
const userStore = useUserStore()
const me = ref<PointsMe>({})
const articles = ref<BlogArticle[]>([])
const favorites = ref<BlogArticle[]>([])
const profileOpen = ref(false)
const pwdOpen = ref(false)
const profile = reactive<Partial<UserInfo>>({})
const pwd = reactive({ oldPassword: '', newPassword: '', confirmPassword: '' })

async function load() {
  me.value = await pointsApi.me()
  userStore.applyPoints(me.value)
  await userStore.refreshExtras()
  const page = await blogApi.mine(1, 20).catch(() => ({ records: [] as BlogArticle[] }))
  articles.value = page.records || []
  favorites.value = await blogApi.favorites().catch(() => [])
  Object.assign(profile, userStore.user || {})
}

async function checkin() {
  try {
    const r = await pointsApi.checkin()
    message.success(r.already ? '今日已签到' : `签到成功，+${r.awarded} 积分`)
    await load()
  } catch (e) {
    message.error((e as Error).message)
  }
}

async function saveProfile() {
  const info = await profileApi.update(profile)
  userStore.persist(info)
  profileOpen.value = false
  message.success('资料已更新')
}

async function onAvatar(file: File) {
  profile.avatar = await uploadFile(file, 'avatar')
  return false
}

async function savePwd() {
  await profileApi.changePassword(pwd)
  pwdOpen.value = false
  message.success('密码已修改')
}

function logout() {
  userStore.logout()
  router.replace('/')
}

function openArticle(record: BlogArticle) {
  if (record.status === 1) {
    router.push(`/blog/${record.id}`)
    return
  }
  router.push({ path: `/blog/${record.id}`, query: { preview: '1' } })
}

function statusColor(status?: number) {
  if (status === 1) return 'success'
  if (status === 2) return 'error'
  return 'processing'
}

onMounted(load)
</script>

<template>
  <div class="page-wrap user">
    <div class="ms-card hero">
      <a-avatar :size="64" :src="fileUrl(userStore.user?.avatar)">{{ userStore.displayName.slice(0, 1) }}</a-avatar>
      <div class="who">
        <h2>
          {{ userStore.displayName }}
          <a-tag v-if="userStore.member?.member" color="gold">
            {{ userStore.member.lifetime ? '永久会员' : (userStore.member.planName || '会员') }}
          </a-tag>
        </h2>
        <p class="contact">{{ userStore.user?.email || userStore.user?.phone || '完善资料，同步 App 账号' }}</p>
        <p v-if="userStore.member?.member" class="expire">{{ memberExpireLabel(userStore.member) }}</p>
      </div>
      <div class="ops">
        <a-button @click="profileOpen = true">编辑资料</a-button>
        <a-button @click="pwdOpen = true">修改密码</a-button>
        <a-button danger @click="logout">退出登录</a-button>
      </div>
    </div>

    <div class="grid">
      <div class="ms-card block">
        <div class="pts">
          <div>
            <div class="label">我的积分</div>
            <div class="num">{{ me.points || 0 }}</div>
            <div>连续签到 {{ me.streak || 0 }} 天</div>
          </div>
          <a-button type="primary" :disabled="me.todayChecked" @click="checkin">
            {{ me.todayChecked ? '今日已签到' : `签到 +${me.todayReward || 10}` }}
          </a-button>
        </div>
      </div>
      <div class="ms-card block">
        <h3>学习奖励</h3>
        <p>今日学习 {{ me.studyMinutes || 0 }} 分钟，已获 {{ me.studyPointsToday || 0 }} 积分</p>
        <a-button @click="router.push('/bank')">去学习</a-button>
      </div>
    </div>

    <div class="ms-card block assets">
      <div class="hd"><h3>资产与权益</h3></div>
      <div class="asset-grid">
        <button type="button" class="asset" @click="router.push('/member')">
          <span class="ico">👑</span>
          <b>我的会员</b>
          <em>{{ userStore.member?.member ? '已开通' : '开通平台会员' }}</em>
        </button>
        <button type="button" class="asset" @click="router.push('/space/member')">
          <span class="ico">💎</span>
          <b>空间会员定价</b>
          <em>设置专属会员价格</em>
        </button>
        <button type="button" class="asset" @click="router.push('/video/upload')">
          <span class="ico">🎬</span>
          <b>上传视频</b>
          <em>投稿自己的视频</em>
        </button>
        <button type="button" class="asset" @click="router.push('/profile/wallet')">
          <span class="ico">💰</span>
          <b>我的钱包</b>
          <em>余额、流水与提现</em>
        </button>
        <button type="button" class="asset" @click="router.push('/profile/earnings')">
          <span class="ico">📈</span>
          <b>创作收益</b>
          <em>分成、奖励与结算</em>
        </button>
        <button type="button" class="asset" @click="router.push('/mall/orders')">
          <span class="ico">🛍️</span>
          <b>商城订单</b>
          <em>积分兑换记录</em>
        </button>
      </div>
    </div>

    <div class="ms-card block">
      <div class="hd">
        <h3>我的专栏</h3>
        <a-button type="primary" @click="router.push('/blog/compose')">发布专栏</a-button>
      </div>
      <div class="mine-list">
        <div v-for="record in articles" :key="record.id" class="mine-row">
          <div class="mine-main" @click="openArticle(record)">
            <div class="title">{{ record.title }}</div>
            <div class="sub">
              <a-tag :color="statusColor(record.status)">{{ blogStatusLabel(record.status) }}</a-tag>
              <span>{{ formatTime(record.publishTime) }}</span>
            </div>
            <div v-if="record.status === 2 && record.rejectReason" class="reason">驳回：{{ record.rejectReason }}</div>
          </div>
          <a-button
            v-if="record.status !== 1"
            type="link"
            @click.stop="router.push({ path: '/blog/compose', query: { id: record.id } })"
          >
            编辑
          </a-button>
        </div>
        <div v-if="!articles.length" class="empty">暂无投稿，去发布第一篇专栏吧</div>
      </div>
    </div>

    <div class="ms-card block">
      <h3>我的收藏</h3>
      <div v-for="item in favorites" :key="item.id" class="fav" @click="router.push(`/blog/${item.id}`)">{{ item.title }}</div>
      <div v-if="!favorites.length" class="empty">暂无收藏</div>
    </div>

    <a-modal v-model:open="profileOpen" title="编辑资料" @ok="saveProfile">
      <a-form layout="vertical">
        <a-form-item label="头像">
          <a-upload :show-upload-list="false" :before-upload="onAvatar" accept="image/*">
            <a-avatar :src="fileUrl(profile.avatar)" :size="48">上传</a-avatar>
          </a-upload>
        </a-form-item>
        <a-form-item label="昵称"><a-input v-model:value="profile.nickname" /></a-form-item>
        <a-form-item label="签名"><a-input v-model:value="profile.sign" /></a-form-item>
      </a-form>
    </a-modal>
    <a-modal v-model:open="pwdOpen" title="修改密码" @ok="savePwd">
      <a-form layout="vertical">
        <a-form-item label="旧密码"><a-input-password v-model:value="pwd.oldPassword" /></a-form-item>
        <a-form-item label="新密码"><a-input-password v-model:value="pwd.newPassword" /></a-form-item>
        <a-form-item label="确认密码"><a-input-password v-model:value="pwd.confirmPassword" /></a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<style scoped>
.hero { display: flex; gap: 16px; align-items: center; padding: 20px; }
.who { flex: 1; }
.who .contact { color: #6b7280; margin: 4px 0 0; }
.who .expire {
  margin: 6px 0 0;
  color: #b45309;
  font-size: 13px;
  font-weight: 600;
}
.ops { display: flex; gap: 8px; }
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin: 16px 0; }
.block { padding: 16px 20px 20px; margin-bottom: 16px; }
.pts { display: flex; justify-content: space-between; align-items: center; }
.num { font-size: 36px; font-weight: 700; }
.label { color: #6b7280; }
.hd { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
.reason { color: #ef4444; font-size: 12px; margin-top: 4px; }
.mine-list { margin-top: 4px; }
.mine-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid #f3f4f6;
}
.mine-main {
  flex: 1;
  min-width: 0;
  cursor: pointer;
}
.mine-main .title {
  font-size: 15px;
  font-weight: 600;
  color: #0f172a;
  line-height: 1.45;
}
.mine-main:hover .title { color: #1677ff; }
.mine-main .sub {
  margin-top: 6px;
  display: flex;
  align-items: center;
  gap: 10px;
  color: #94a3b8;
  font-size: 12px;
}
.fav { padding: 10px 0; border-bottom: 1px solid #f3f4f6; cursor: pointer; }
.empty { color: #9ca3af; padding: 12px 0; }
.asset-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}
.asset {
  border: 1px solid #eef2f7;
  background: #fafcff;
  border-radius: 8px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  cursor: pointer;
  text-align: left;
}
.asset:hover { border-color: #cfe2ff; background: #f4f9ff; }
.asset .ico { font-size: 20px; }
.asset b { font-size: 14px; color: #1f2d3d; }
.asset em { font-style: normal; font-size: 12px; color: #94a3b8; }
@media (max-width: 900px) {
  .asset-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
</style>
