<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { DownOutlined } from '@ant-design/icons-vue'
import type { MenuProps } from 'ant-design-vue'
import { useUserStore } from '@/stores/user'
import { fileUrl } from '@/utils/format'

const router = useRouter()
const userStore = useUserStore()

const displayName = computed(() => userStore.displayName)

const onUserMenu: MenuProps['onClick'] = ({ key }) => {
  if (key === 'logout') {
    userStore.logout()
    router.push('/')
    return
  }
  const map: Record<string, string> = {
    profile: '/profile',
    favorites: '/profile',
    points: '/profile',
    orders: '/mall/orders',
  }
  const path = map[String(key)]
  if (path) router.push(path)
}
</script>

<template>
  <header class="home-header">
    <!-- 第一层：轻量信息栏 -->
    <div class="top-bar">
      <div class="page-wrap top-inner">
        <span class="slogan">让技术学习更简单，让面试更有底气！</span>
        <div class="top-right">
          <router-link class="text-link" to="/points-mall">成为会员</router-link>
          <router-link class="text-link" to="/points-mall">积分商城</router-link>
          <router-link class="text-link" to="/contact">帮助中心</router-link>
          <template v-if="!userStore.loggedIn">
            <router-link class="btn-login" to="/login">登录</router-link>
            <router-link class="btn-register" to="/register">注册</router-link>
          </template>
        </div>
      </div>
    </div>

    <!-- 第二层：Logo 品牌区 -->
    <div class="brand-bar">
      <div class="page-wrap brand-inner">
        <div class="brand" @click="router.push('/')">
          <span class="logo" aria-hidden="true">J</span>
          <div class="brand-text">
            <div class="brand-name">码上Offer</div>
            <div class="brand-sub">专业的程序员面试学习平台</div>
          </div>
        </div>

        <p v-if="!userStore.loggedIn" class="motto">更好的自己，从每一次学习开始！</p>

        <a-dropdown v-else placement="bottomRight" :trigger="['click']">
          <button class="user-area" type="button">
            <a-avatar :src="fileUrl(userStore.user?.avatar)" :size="36">
              {{ displayName.slice(0, 1) }}
            </a-avatar>
            <span class="nickname">{{ displayName }}</span>
            <DownOutlined class="caret" />
          </button>
          <template #overlay>
            <a-menu @click="onUserMenu">
              <a-menu-item key="profile">个人中心</a-menu-item>
              <a-menu-item key="favorites">我的收藏</a-menu-item>
              <a-menu-item key="points">我的积分</a-menu-item>
              <a-menu-item key="orders">我的订单</a-menu-item>
              <a-menu-divider />
              <a-menu-item key="logout">退出登录</a-menu-item>
            </a-menu>
          </template>
        </a-dropdown>
      </div>
    </div>
  </header>
</template>

<style scoped>
.home-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: #fff;
}

.top-bar {
  height: 36px;
  background: #ffffff;
  border-bottom: 1px solid #eef2f7;
}
.top-inner {
  height: 36px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
  color: #64748b;
}
.slogan {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.top-right {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-shrink: 0;
}
.text-link {
  color: #64748b;
  font-size: 13px;
  white-space: nowrap;
}
.text-link:hover {
  color: #1677ff;
}
.btn-login,
.btn-register {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 84px;
  height: 32px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 500;
  line-height: 1;
}
.btn-login {
  background: #ffffff;
  border: 1px solid #dce6f2;
  color: #334155;
}
.btn-login:hover {
  border-color: #1677ff;
  color: #1677ff;
}
.btn-register {
  background: #1677ff;
  border: none;
  color: #ffffff;
}
.btn-register:hover {
  background: #0f6bef;
  color: #ffffff;
}

.brand-bar {
  height: 76px;
  background: #ffffff;
  border-bottom: 1px solid #eef2f7;
}
.brand-inner {
  height: 76px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.brand {
  display: flex;
  align-items: center;
  gap: 14px;
  cursor: pointer;
  min-width: 0;
}
.logo {
  width: 52px;
  height: 52px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  color: #fff;
  font-weight: 800;
  font-size: 24px;
  background: linear-gradient(135deg, #1677ff 0%, #3b8bff 100%);
  flex-shrink: 0;
}
.brand-name {
  font-size: 24px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.2;
}
.brand-sub {
  margin-top: 4px;
  font-size: 14px;
  color: #64748b;
  line-height: 1.3;
}
.motto {
  margin: 0;
  color: #4f7fea;
  font-size: 18px;
  font-style: italic;
  font-family: 'Segoe Script', 'Apple Chancery', 'Brush Script MT', 'KaiTi', 'STKaiti', cursive;
  letter-spacing: 0.5px;
  white-space: nowrap;
}
.user-area {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  border: 0;
  background: transparent;
  padding: 4px 6px;
  border-radius: 999px;
}
.user-area:hover {
  background: #f8fafc;
}
.nickname {
  font-size: 14px;
  color: #334155;
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.caret {
  font-size: 10px;
  color: #94a3b8;
}

@media (max-width: 900px) {
  .slogan {
    display: none;
  }
  .top-inner {
    justify-content: flex-end;
  }
  .motto {
    display: none;
  }
  .brand-sub {
    display: none;
  }
  .brand-name {
    font-size: 20px;
  }
  .logo {
    width: 44px;
    height: 44px;
    font-size: 20px;
  }
}

@media (max-width: 560px) {
  .text-link {
    display: none;
  }
  .top-right {
    gap: 10px;
  }
}
</style>
