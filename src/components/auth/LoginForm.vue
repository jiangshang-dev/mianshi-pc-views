<script setup lang="ts">
import { provide, ref } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import EmailCodeLogin from '@/components/auth/EmailCodeLogin.vue'
import PasswordLogin from '@/components/auth/PasswordLogin.vue'
import type { AuthLoginTab } from '@/types/auth'

const props = withDefaults(
  defineProps<{
    initialTab?: AuthLoginTab
  }>(),
  { initialTab: 'email' },
)

const emit = defineEmits<{
  success: []
}>()

const router = useRouter()
const tab = ref<AuthLoginTab>(props.initialTab)
const agreed = ref(false)

provide('ensureAuthAgreed', () => {
  if (!agreed.value) {
    message.warning('请先阅读并同意用户协议和隐私政策')
    return false
  }
  return true
})
</script>

<template>
  <div class="login-card">
    <h2>欢迎回来</h2>
    <p class="sub">登录码上Offer，继续你的学习之旅</p>

    <div class="tabs">
      <button type="button" :class="{ on: tab === 'email' }" @click="tab = 'email'">
        邮箱验证码登录
      </button>
      <button type="button" :class="{ on: tab === 'password' }" @click="tab = 'password'">
        用户名密码登录
      </button>
      <i class="indicator" :class="tab" />
    </div>

    <div class="agree-wrap">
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
    </div>

    <EmailCodeLogin v-if="tab === 'email'" @success="emit('success')" />
    <PasswordLogin v-else @success="emit('success')" />

    <p class="foot">
      还没有账号？
      <a @click="router.push('/register')">立即注册</a>
    </p>
  </div>
</template>

<style scoped lang="scss">
.login-card {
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
.tabs {
  position: relative;
  display: grid;
  grid-template-columns: 1fr 1fr;
  margin-bottom: 22px;
  border-bottom: 1px solid #eef2f7;
  button {
    height: 44px;
    border: 0;
    background: transparent;
    color: #64748b;
    font-size: 14px;
    cursor: pointer;
    &.on {
      color: #1677ff;
      font-weight: 600;
    }
  }
  .indicator {
    position: absolute;
    bottom: -1px;
    left: 0;
    width: 50%;
    height: 2px;
    background: #1677ff;
    border-radius: 2px;
    transition: transform 0.2s ease;
    &.password {
      transform: translateX(100%);
    }
  }
}
.agree-wrap {
  margin-bottom: 16px;
}
.check {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  cursor: pointer;
  position: relative;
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
  .login-card {
    width: calc(100% - 40px);
    max-width: 460px;
    padding: 28px 22px;
  }
}
</style>
