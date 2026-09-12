<script setup lang="ts">
import { inject, ref } from 'vue'
import { MailOutlined, LockOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import { authApi } from '@/api/auth'
import { useUserStore } from '@/stores/user'

const emit = defineEmits<{
  success: []
}>()

const ensureAgreed = inject<() => boolean>('ensureAuthAgreed', () => true)
const userStore = useUserStore()
const email = ref('')
const code = ref('')
const loading = ref(false)
const sending = ref(false)
const countdown = ref(0)

function validEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
}

async function sendCode() {
  const value = email.value.trim()
  if (!validEmail(value)) {
    message.warning('请输入正确的邮箱地址')
    return
  }
  if (countdown.value > 0 || sending.value) return
  sending.value = true
  try {
    await authApi.sendEmailCode(value, 'login')
    message.success('验证码已发送，请查收邮箱')
    countdown.value = 60
    const timer = setInterval(() => {
      countdown.value -= 1
      if (countdown.value <= 0) clearInterval(timer)
    }, 1000)
  } catch (e) {
    message.error((e as Error).message || '发送失败')
  } finally {
    sending.value = false
  }
}

async function submit() {
  if (!ensureAgreed()) return
  const mail = email.value.trim()
  const otp = code.value.trim()
  if (!validEmail(mail)) {
    message.warning('请输入正确的邮箱地址')
    return
  }
  if (otp.length < 4 || otp.length > 6) {
    message.warning('请输入4-6位验证码')
    return
  }
  loading.value = true
  try {
    await userStore.loginByEmail(mail, otp)
    message.success('登录成功')
    emit('success')
  } catch (e) {
    message.error((e as Error).message || '登录失败')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <form class="form" @submit.prevent="submit">
    <label class="field">
      <MailOutlined class="ico" />
      <input v-model="email" type="email" placeholder="请输入邮箱地址" autocomplete="email" />
    </label>
    <label class="field code">
      <LockOutlined class="ico" />
      <input
        v-model="code"
        type="text"
        maxlength="6"
        placeholder="请输入验证码"
        autocomplete="one-time-code"
      />
      <button type="button" class="get-code" :disabled="countdown > 0 || sending" @click="sendCode">
        {{ countdown > 0 ? `${countdown}s 后重新获取` : '获取验证码' }}
      </button>
    </label>
    <button class="submit" type="submit" :disabled="loading">
      {{ loading ? '登录中...' : '登录' }}
    </button>
  </form>
</template>

<style scoped lang="scss">
.form {
  display: flex;
  flex-direction: column;
}
.field {
  height: 48px;
  margin-bottom: 18px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #fff;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 14px;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
  &:focus-within {
    border-color: #1677ff;
    box-shadow: 0 0 0 3px rgba(22, 119, 255, 0.08);
  }
}
.ico {
  color: #94a3b8;
  font-size: 16px;
}
input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: none;
  font-size: 14px;
  color: #0f172a;
  background: transparent;
  &::placeholder {
    color: #94a3b8;
  }
}
.code .get-code {
  border: 0;
  background: transparent;
  color: #1677ff;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  padding: 0;
  &:disabled {
    color: #94a3b8;
    cursor: not-allowed;
  }
}
.submit {
  width: 100%;
  height: 50px;
  border: 0;
  border-radius: 12px;
  background: linear-gradient(90deg, #1677ff, #348cff);
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  &:disabled {
    opacity: 0.7;
    cursor: not-allowed;
  }
  &:not(:disabled):hover {
    filter: brightness(1.03);
  }
}
</style>
