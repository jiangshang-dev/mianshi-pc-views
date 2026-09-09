<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { App } from 'ant-design-vue'
import { authApi } from '@/api'
import { useUserStore } from '@/stores/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const { message } = App.useApp()
const hint = ref('')
const sending = ref(false)
const loading = ref(false)
const countdown = ref(0)
const mode = computed(() => (route.path === '/register' || route.meta.mode === 'register' ? 'register' : 'login'))
const tab = ref<'password' | 'email'>('password')
const form = reactive({
  account: '',
  password: '',
  email: '',
  code: '',
  newPassword: '',
  confirmPassword: '',
})

function goHome() {
  const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/'
  router.replace(redirect || '/')
}

function showHint(text: string, type: 'warning' | 'error' | 'success' = 'warning') {
  hint.value = text
  if (type === 'success') message.success(text)
  else if (type === 'error') message.error(text)
  else message.warning(text)
}

async function sendCode() {
  if (!form.email.trim()) {
    showHint('请先填写邮箱')
    return
  }
  sending.value = true
  try {
    await authApi.sendEmailCode(form.email.trim(), 'login')
    showHint('验证码已发送，请查收邮箱', 'success')
    countdown.value = 60
    const t = setInterval(() => {
      countdown.value -= 1
      if (countdown.value <= 0) clearInterval(t)
    }, 1000)
  } catch (e) {
    showHint((e as Error).message, 'error')
  } finally {
    sending.value = false
  }
}

async function onPasswordLogin() {
  if (!form.account.trim() || !form.password) {
    showHint('请输入账号和密码')
    return
  }
  loading.value = true
  hint.value = ''
  try {
    await userStore.loginByPassword(form.account.trim(), form.password)
    showHint('登录成功', 'success')
    goHome()
  } catch (e) {
    showHint((e as Error).message, 'error')
  } finally {
    loading.value = false
  }
}

async function onEmailLogin() {
  if (!form.email.trim() || !form.code.trim()) {
    showHint('请输入邮箱和验证码')
    return
  }
  if (mode.value === 'register' && form.newPassword && form.newPassword !== form.confirmPassword) {
    showHint('两次密码不一致')
    return
  }
  loading.value = true
  hint.value = ''
  try {
    const result = await userStore.loginByEmail(form.email.trim(), form.code.trim())
    if (mode.value === 'register' && form.newPassword) {
      const { profileApi } = await import('@/api')
      await profileApi.changePassword({
        newPassword: form.newPassword,
        confirmPassword: form.confirmPassword,
      })
    }
    showHint(result.isNewUser || mode.value === 'register' ? '注册并登录成功' : '登录成功', 'success')
    goHome()
  } catch (e) {
    showHint((e as Error).message, 'error')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="auth-page">
    <div class="panel ms-card">
      <div class="brand" @click="router.push('/')">
        <span>&lt;/&gt;</span>
        <b>码上 Offer</b>
      </div>
      <h2>{{ mode === 'register' ? '创建账号' : '欢迎回来' }}</h2>
      <p class="sub">与鸿蒙 App 共用同一账号，学习记录与积分实时同步</p>
      <a-tabs v-if="mode === 'login'" v-model:activeKey="tab">
        <a-tab-pane key="password" tab="账号密码" />
        <a-tab-pane key="email" tab="邮箱验证码" />
      </a-tabs>

      <div v-if="mode === 'login' && tab === 'password'" class="form">
        <div class="field">
          <label>账号</label>
          <a-input v-model:value="form.account" size="large" placeholder="用户名 / 手机号 / 邮箱" @pressEnter="onPasswordLogin" />
        </div>
        <div class="field">
          <label>密码</label>
          <a-input-password v-model:value="form.password" size="large" placeholder="请输入密码" @pressEnter="onPasswordLogin" />
        </div>
        <a-button type="primary" size="large" block :loading="loading" @click="onPasswordLogin">登录</a-button>
        <p v-if="hint" class="hint">{{ hint }}</p>
      </div>

      <div v-else class="form">
        <div class="field">
          <label>邮箱</label>
          <a-input v-model:value="form.email" size="large" placeholder="name@example.com" />
        </div>
        <div class="field">
          <label>验证码</label>
          <div class="code-row">
            <a-input v-model:value="form.code" size="large" placeholder="6 位验证码" @pressEnter="onEmailLogin" />
            <a-button size="large" :disabled="countdown > 0" :loading="sending" @click="sendCode">
              {{ countdown > 0 ? `${countdown}s` : '获取验证码' }}
            </a-button>
          </div>
        </div>
        <template v-if="mode === 'register'">
          <div class="field">
            <label>设置密码（可选）</label>
            <a-input-password v-model:value="form.newPassword" size="large" placeholder="设置后可用密码登录" />
          </div>
          <div class="field">
            <label>确认密码</label>
            <a-input-password v-model:value="form.confirmPassword" size="large" />
          </div>
        </template>
        <a-button type="primary" size="large" block :loading="loading" @click="onEmailLogin">
          {{ mode === 'register' ? '注册并登录' : '登录' }}
        </a-button>
        <p v-if="hint" class="hint">{{ hint }}</p>
      </div>

      <div class="switch">
        <template v-if="mode === 'login'">
          还没有账号？<a @click="router.push('/register')">立即注册</a>
        </template>
        <template v-else>
          已有账号？<a @click="router.push('/login')">去登录</a>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.auth-page {
  min-height: 100vh;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 40px 16px;
  background: linear-gradient(180deg, #eef5ff, #f5f7fb);
}
.panel { width: 420px; padding: 32px; }
.brand { display: flex; align-items: center; gap: 8px; color: #1677ff; cursor: pointer; }
.brand span {
  width: 32px; height: 32px; border-radius: 10px; background: #1677ff; color: #fff;
  display: grid; place-items: center;
}
h2 { margin: 18px 0 6px; }
.sub { color: #6b7280; margin-bottom: 8px; }
.form { margin-top: 8px; }
.field { margin-bottom: 16px; }
.field label { display: block; margin-bottom: 8px; }
.code-row { display: flex; gap: 8px; }
.code-row :deep(.ant-input) { flex: 1; }
.switch { margin-top: 16px; text-align: center; color: #6b7280; }
.switch a { color: #1677ff; cursor: pointer; }
.hint { margin: 12px 0 0; color: #ff4d4f; text-align: center; }
</style>
