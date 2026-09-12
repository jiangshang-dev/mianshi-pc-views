<script setup lang="ts">
import { inject, ref } from 'vue'
import { useRouter } from 'vue-router'
import { UserOutlined, LockOutlined, EyeOutlined, EyeInvisibleOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import { useUserStore } from '@/stores/user'

const emit = defineEmits<{
  success: []
}>()

const ensureAgreed = inject<() => boolean>('ensureAuthAgreed', () => true)
const router = useRouter()
const userStore = useUserStore()
const username = ref('')
const password = ref('')
const remember = ref(true)
const showPwd = ref(false)
const loading = ref(false)

async function submit() {
  if (!ensureAgreed()) return
  if (!username.value.trim() || !password.value) {
    message.warning('请输入用户名和密码')
    return
  }
  loading.value = true
  try {
    await userStore.loginByPassword(username.value.trim(), password.value)
    if (remember.value) {
      localStorage.setItem('ms_remember_account', username.value.trim())
    } else {
      localStorage.removeItem('ms_remember_account')
    }
    message.success('登录成功')
    emit('success')
  } catch (e) {
    message.error((e as Error).message || '登录失败')
  } finally {
    loading.value = false
  }
}

const saved = localStorage.getItem('ms_remember_account')
if (saved) username.value = saved
</script>

<template>
  <form class="form" @submit.prevent="submit">
    <label class="field">
      <UserOutlined class="ico" />
      <input v-model="username" type="text" placeholder="请输入用户名" autocomplete="username" />
    </label>
    <label class="field">
      <LockOutlined class="ico" />
      <input
        v-model="password"
        :type="showPwd ? 'text' : 'password'"
        placeholder="请输入密码"
        autocomplete="current-password"
      />
      <button type="button" class="eye" @click="showPwd = !showPwd">
        <EyeOutlined v-if="showPwd" />
        <EyeInvisibleOutlined v-else />
      </button>
    </label>

    <div class="row">
      <label class="check">
        <input v-model="remember" type="checkbox" />
        <span class="box" />
        <em>记住我</em>
      </label>
      <button type="button" class="link" @click="router.push('/forgot-password')">忘记密码？</button>
    </div>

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
.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: -4px 0 18px;
}
.check {
  display: inline-flex;
  align-items: center;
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
    border-radius: 4px;
    border: 1px solid #cbd5e1;
    background: #fff;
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
  }
}
.link {
  border: 0;
  background: transparent;
  color: #1677ff;
  font-size: 13px;
  cursor: pointer;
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
}
</style>
