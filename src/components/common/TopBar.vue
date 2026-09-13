<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { CrownFilled, DownOutlined } from '@ant-design/icons-vue'
import type { MenuProps } from 'ant-design-vue'
import { useUserStore } from '@/stores/user'
import { fileUrl } from '@/utils/format'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const displayName = computed(() => userStore.displayName)
const onMember = computed(() => route.path.startsWith('/member'))

const onUserMenu: MenuProps['onClick'] = ({ key }) => {
  if (key === 'logout') {
    userStore.logout()
    router.push('/')
    return
  }
  const map: Record<string, string> = {
    profile: '/profile',
    favorites: '/favorites',
    points: '/profile',
    orders: '/mall/orders',
  }
  const path = map[String(key)]
  if (path) router.push(path)
}
</script>

<template>
  <div class="top-bar">
    <div class="page-wrap top-inner">
      <span class="slogan">让技术学习更简单，让面试更有底气！</span>
      <div class="top-right">
        <router-link class="text-link" to="/">首页</router-link>
<!--        <router-link class="text-link" to="/contact">帮助中心</router-link>-->
<!--        <router-link class="text-link" to="/contact">联系我们</router-link>-->
        <router-link class="text-link member-link" :class="{ active: onMember }" to="/member">
          <CrownFilled class="crown" />
          成为会员
        </router-link>
        <router-link class="text-link" to="/mall">积分商城</router-link>

        <template v-if="!userStore.loggedIn">
          <router-link class="btn-login" to="/login">登录</router-link>
          <router-link class="btn-register" to="/register">注册</router-link>
        </template>

        <a-dropdown v-else placement="bottomRight" :trigger="['click']">
          <button class="user-area" type="button">
            <a-avatar :src="fileUrl(userStore.user?.avatar)" :size="28">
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
  </div>
</template>

<style scoped lang="scss">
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
  display: inline-flex;
  align-items: center;
  gap: 4px;
  &:hover {
    color: #1677ff;
  }
  &.active {
    color: #f59e0b;
    font-weight: 600;
  }
}
.crown {
  color: #f59e0b;
  font-size: 13px;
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
  &:hover {
    border-color: #1677ff;
    color: #1677ff;
  }
}
.btn-register {
  background: #1677ff;
  border: none;
  color: #ffffff;
  &:hover {
    background: #0f6bef;
    color: #ffffff;
  }
}
.user-area {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  border: 0;
  background: transparent;
  padding: 2px 4px;
  border-radius: 999px;
  &:hover {
    background: #f8fafc;
  }
}
.nickname {
  font-size: 13px;
  color: #334155;
  max-width: 96px;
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
}
@media (max-width: 720px) {
  .text-link:not(.member-link) {
    display: none;
  }
  .top-right {
    gap: 10px;
  }
}
</style>
