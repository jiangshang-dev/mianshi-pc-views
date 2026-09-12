import axios, { type AxiosRequestConfig } from 'axios'
import { clearAuth, getToken } from '@/utils/auth'
import type { JeecgResult } from '@/types/models'

function kickToLogin() {
  if (window.location.pathname.startsWith('/login')) return
  const redirect = encodeURIComponent(window.location.pathname + window.location.search)
  window.location.assign(`/login?redirect=${redirect}`)
}

const http = axios.create({
  baseURL: import.meta.env.DEV ? '' : import.meta.env.VITE_APP_API_BASE_URL,
  timeout: 20000,
})

http.interceptors.request.use((config) => {
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  config.headers['X-Login-Device'] = 'PC Web'
  return config
})

http.interceptors.response.use(
  (resp) => {
    const data = resp.data as JeecgResult
    if (data && data.success === false) {
      const msg = data.message || '请求失败'
      if (msg.includes('登录') || msg.includes('token') || msg.includes('Token') || data.code === 401) {
        clearAuth()
        kickToLogin()
      }
      return Promise.reject(new Error(msg))
    }
    return resp
  },
  (err) => {
    const status = err?.response?.status
    const msg = err?.response?.data?.message || err.message || '网络异常'
    if (status === 401) {
      clearAuth()
      kickToLogin()
    }
    return Promise.reject(new Error(msg))
  },
)

export async function get<T>(url: string, params?: Record<string, unknown>) {
  const resp = await http.get<JeecgResult<T>>(url, { params })
  return (resp.data.result ?? resp.data.data ?? resp.data) as T
}

export async function post<T>(url: string, body?: unknown, config?: AxiosRequestConfig) {
  const resp = await http.post<JeecgResult<T>>(url, body ?? {}, config)
  return (resp.data.result ?? resp.data.data ?? resp.data) as T
}

export async function put<T>(url: string, body?: unknown) {
  const resp = await http.put<JeecgResult<T>>(url, body ?? {})
  return (resp.data.result ?? resp.data.data ?? resp.data) as T
}

export async function unwrapMessage(url: string, body?: unknown) {
  const resp = await http.post<JeecgResult<string>>(url, body ?? {})
  return resp.data.message || 'ok'
}

export { http }
