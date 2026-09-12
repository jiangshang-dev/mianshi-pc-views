<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import AuthLayout from '@/layouts/AuthLayout.vue'
import { authApi } from '@/api/auth'

const router = useRouter()
const step = ref<'account' | 'reset'>('account')
const loading = ref(false)
const sending = ref(false)
const countdown = ref(0)
const form = reactive({
  account: '',
  code: '',
  newPassword: '',
  confirmPassword: '',
})

async function sendCode() {
  if (!form.account.trim()) {
    message.warning('请输入账号（用户名/邮箱/手机号）')
    return
  }
  sending.value = true
  try {
    await authApi.sendResetCode(form.account.trim())
    message.success('验证码已发送')
    step.value = 'reset'
    countdown.value = 60
    const t = setInterval(() => {
      countdown.value -= 1
      if (countdown.value <= 0) clearInterval(t)
    }, 1000)
  } catch (e) {
    message.error((e as Error).message || '发送失败')
  } finally {
    sending.value = false
  }
}

async function submit() {
  if (!form.code.trim() || !form.newPassword || !form.confirmPassword) {
    message.warning('请完整填写重置信息')
    return
  }
  if (form.newPassword !== form.confirmPassword) {
    message.warning('两次输入的密码不一致')
    return
  }
  loading.value = true
  try {
    await authApi.resetPassword({
      account: form.account.trim(),
      code: form.code.trim(),
      newPassword: form.newPassword,
      confirmPassword: form.confirmPassword,
    })
    message.success('密码重置成功，请登录')
    router.replace({ path: '/login', query: { tab: 'password' } })
  } catch (e) {
    message.error((e as Error).message || '重置失败')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <AuthLayout>
    <div class="card">
      <h2>忘记密码</h2>
      <p class="sub">通过账号验证码重置登录密码</p>
      <label class="field">
        <input v-model="form.account" placeholder="用户名 / 邮箱 / 手机号" />
      </label>
      <template v-if="step === 'reset'">
        <label class="field code">
          <input v-model="form.code" placeholder="验证码" />
          <button type="button" :disabled="countdown > 0 || sending" @click="sendCode">
            {{ countdown > 0 ? `${countdown}s` : '重新获取' }}
          </button>
        </label>
        <label class="field">
          <input v-model="form.newPassword" type="password" placeholder="新密码" />
        </label>
        <label class="field">
          <input v-model="form.confirmPassword" type="password" placeholder="确认新密码" />
        </label>
        <button class="btn" type="button" :disabled="loading" @click="submit">
          {{ loading ? '提交中...' : '确认重置' }}
        </button>
      </template>
      <button v-else class="btn" type="button" :disabled="sending" @click="sendCode">
        {{ sending ? '发送中...' : '获取验证码' }}
      </button>
      <p class="foot"><a @click="router.push('/login')">返回登录</a></p>
    </div>
  </AuthLayout>
</template>

<style scoped lang="scss">
.card {
  width: 480px;
  max-width: 100%;
  padding: 40px;
  background: #fff;
  border-radius: 20px;
  box-shadow: 0 12px 40px rgba(15, 23, 42, 0.08);
}
h2 {
  margin: 0;
  font-size: 28px;
  color: #0f172a;
}
.sub {
  margin: 8px 0 24px;
  color: #94a3b8;
}
.field {
  height: 48px;
  margin-bottom: 16px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  display: flex;
  align-items: center;
  padding: 0 14px;
  input {
    flex: 1;
    border: 0;
    outline: none;
  }
  button {
    border: 0;
    background: transparent;
    color: #1677ff;
    cursor: pointer;
  }
}
.btn {
  width: 100%;
  height: 50px;
  border: 0;
  border-radius: 12px;
  background: #1677ff;
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
}
.foot {
  margin-top: 18px;
  text-align: center;
  a {
    color: #1677ff;
    cursor: pointer;
  }
}
</style>
