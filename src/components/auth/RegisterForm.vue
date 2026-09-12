<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  UserOutlined,
  LockOutlined,
  EyeOutlined,
  EyeInvisibleOutlined,
} from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()
const username = ref('')
const password = ref('')
const confirmPassword = ref('')
const agreed = ref(false)
const showPwd = ref(false)
const showConfirm = ref(false)
const loading = ref(false)

const strength = computed(() => {
  const p = password.value
  if (!p) return { level: 0, text: '' }
  const hasLetter = /[A-Za-z]/.test(p)
  const hasDigit = /\d/.test(p)
  const hasSpecial = /[^A-Za-z0-9]/.test(p)
  if (hasLetter && hasDigit && hasSpecial && p.length >= 8) return { level: 3, text: '强' }
  if (hasLetter && hasDigit) return { level: 2, text: '中' }
  return { level: 1, text: '弱' }
})

async function submit() {
  if (!agreed.value) {
    message.warning('请先阅读并同意用户协议和隐私政策')
    return
  }
  const name = username.value.trim()
  if (!/^[a-zA-Z0-9_\u4e00-\u9fa5]{3,20}$/.test(name)) {
    message.warning('用户名需为3-20位，支持字母、数字、下划线或中文')
    return
  }
  if (password.value.length < 6 || password.value.length > 20) {
    message.warning('密码长度需为6-20位')
    return
  }
  if (!/[A-Za-z]/.test(password.value) || !/\d/.test(password.value)) {
    message.warning('密码需同时包含字母和数字')
    return
  }
  if (password.value !== confirmPassword.value) {
    message.warning('两次输入的密码不一致')
    return
  }
  loading.value = true
  try {
    await userStore.register(name, password.value, confirmPassword.value)
    message.success('注册成功')
    router.replace({ path: '/login', query: { tab: 'password' } })
  } catch (e) {
    message.error((e as Error).message || '注册失败')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="reg-card">
    <h2>注册码上Offer</h2>
    <p class="sub">创建账号，开启你的专属学习空间</p>

    <form class="form" @submit.prevent="submit">
      <label class="field">
        <UserOutlined class="ico" />
        <input
          v-model="username"
          type="text"
          placeholder="请输入用户名（3-20位，字母/数字/下划线）"
          autocomplete="username"
        />
      </label>

      <label class="field">
        <LockOutlined class="ico" />
        <input
          v-model="password"
          :type="showPwd ? 'text' : 'password'"
          placeholder="请输入密码（6-20位，含字母和数字）"
          autocomplete="new-password"
        />
        <button type="button" class="eye" @click="showPwd = !showPwd">
          <EyeOutlined v-if="showPwd" />
          <EyeInvisibleOutlined v-else />
        </button>
      </label>

      <div v-if="password" class="strength">
        <span :class="`lv-${strength.level}`">{{ strength.text }}</span>
        <i /><i /><i />
      </div>

      <label class="field">
        <LockOutlined class="ico" />
        <input
          v-model="confirmPassword"
          :type="showConfirm ? 'text' : 'password'"
          placeholder="请再次输入密码"
          autocomplete="new-password"
        />
        <button type="button" class="eye" @click="showConfirm = !showConfirm">
          <EyeOutlined v-if="showConfirm" />
          <EyeInvisibleOutlined v-else />
        </button>
      </label>

      <label class="check">
        <input v-model="agreed" type="checkbox" />
        <span class="box" />
        <em>
          我已阅读并同意
          <router-link to="/terms">《用户协议》</router-link>
          和
          <router-link to="/privacy">《隐私政策》</router-link>
        </em>
      </label>

      <button class="submit" type="submit" :disabled="loading">
        {{ loading ? '注册中...' : '立即注册' }}
      </button>
    </form>

    <p class="foot">
      已有账号？
      <a @click="router.push('/login')">去登录</a>
    </p>
  </div>
</template>

<style scoped lang="scss">
.reg-card {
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
  font-weight: 700;
  color: #0f172a;
}
.sub {
  margin: 8px 0 24px;
  font-size: 15px;
  color: #94a3b8;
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
.eye {
  border: 0;
  background: transparent;
  color: #94a3b8;
  cursor: pointer;
  display: inline-flex;
}
.strength {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: -8px 0 14px;
  span {
    font-size: 12px;
    min-width: 16px;
    &.lv-1 {
      color: #ef4444;
    }
    &.lv-2 {
      color: #f59e0b;
    }
    &.lv-3 {
      color: #16a34a;
    }
  }
  i {
    flex: 1;
    height: 4px;
    border-radius: 4px;
    background: #e2e8f0;
  }
  .lv-1 ~ i:nth-of-type(1),
  &:has(.lv-1) i:nth-of-type(1) {
    background: #ef4444;
  }
  &:has(.lv-2) i:nth-of-type(1),
  &:has(.lv-2) i:nth-of-type(2) {
    background: #f59e0b;
  }
  &:has(.lv-3) i {
    background: #16a34a;
  }
}
.check {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  cursor: pointer;
  position: relative;
  margin-bottom: 18px;
  input {
    position: absolute;
    opacity: 0;
    width: 0;
    height: 0;
  }
  .box {
    width: 16px;
    height: 16px;
    margin-top: 2px;
    border-radius: 4px;
    border: 1px solid #cbd5e1;
    background: #fff;
    flex-shrink: 0;
    position: relative;
  }
  input:checked + .box {
    border-color: #1677ff;
    background: #1677ff;
    &::after {
      content: '';
      position: absolute;
      left: 4px;
      top: 1px;
      width: 4px;
      height: 8px;
      border: solid #fff;
      border-width: 0 2px 2px 0;
      transform: rotate(45deg);
    }
  }
  em {
    font-style: normal;
    font-size: 13px;
    color: #64748b;
    line-height: 1.5;
    a {
      color: #1677ff;
    }
  }
}
.submit {
  width: 100%;
  height: 50px;
  border: 0;
  border-radius: 12px;
  background: #1677ff;
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  &:disabled {
    opacity: 0.7;
    cursor: not-allowed;
  }
  &:not(:disabled):hover {
    background: #0f6bef;
  }
}
.foot {
  margin: 20px 0 0;
  text-align: center;
  font-size: 14px;
  color: #64748b;
  a {
    color: #1677ff;
    cursor: pointer;
    font-weight: 600;
  }
}
@media (max-width: 900px) {
  .reg-card {
    width: calc(100% - 40px);
    max-width: 460px;
    padding: 28px 22px;
  }
}
</style>
