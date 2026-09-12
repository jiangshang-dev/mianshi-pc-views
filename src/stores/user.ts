import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { authApi, memberApi, pointsApi } from '@/api'
import { clearAuth, getStoredUser, getToken, setAuth, setStoredUser } from '@/utils/auth'
import type { MemberMe, PointsMe, UserInfo } from '@/types/models'

export const useUserStore = defineStore('user', () => {
  const token = ref(getToken())
  const user = ref<UserInfo | null>(getStoredUser<UserInfo>())
  const points = ref(0)
  const todayChecked = ref(false)
  const streak = ref(0)
  const member = ref<MemberMe | null>(null)

  const loggedIn = computed(() => Boolean(token.value))
  const displayName = computed(() => user.value?.nickname || user.value?.username || '码上用户')

  function persist(info?: UserInfo | null) {
    user.value = info ?? null
    if (info) setStoredUser(info)
  }

  async function loginByPassword(account: string, password: string) {
    const result = await authApi.passwordLogin(account, password)
    applyLogin(result.token || '', result.refreshToken, result.userInfo)
    return result
  }

  async function loginByEmail(email: string, code: string) {
    const result = await authApi.emailLogin(email, code)
    applyLogin(result.token || '', result.refreshToken, result.userInfo)
    return result
  }

  async function register(username: string, password: string, confirmPassword: string) {
    await authApi.register(username, password, confirmPassword)
  }

  function applyLogin(nextToken: string, refresh?: string, info?: UserInfo) {
    token.value = nextToken
    setAuth(nextToken, refresh)
    persist(info)
    void refreshExtras()
  }

  async function bootstrap() {
    if (!token.value) return
    try {
      const info = await authApi.info()
      persist(info)
      await refreshExtras()
    } catch {
      logout()
    }
  }

  async function refreshExtras() {
    if (!token.value) return
    try {
      const me = await pointsApi.me()
      applyPoints(me)
    } catch {
      /* ignore */
    }
    try {
      member.value = await memberApi.me()
    } catch {
      member.value = null
    }
  }

  function applyPoints(me: PointsMe) {
    points.value = me.points ?? 0
    todayChecked.value = me.todayChecked === true
    streak.value = me.streak ?? 0
  }

  function logout() {
    token.value = ''
    user.value = null
    points.value = 0
    todayChecked.value = false
    streak.value = 0
    member.value = null
    clearAuth()
  }

  return {
    token,
    user,
    points,
    todayChecked,
    streak,
    member,
    loggedIn,
    displayName,
    loginByPassword,
    loginByEmail,
    register,
    bootstrap,
    refreshExtras,
    applyPoints,
    persist,
    logout,
  }
})
