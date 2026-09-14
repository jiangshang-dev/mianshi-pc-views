import { get, post } from './http'

export interface CsSession {
  id: string
  userId?: number
  userNickname?: string
  clientSource?: string
  status?: number
  agentId?: string
  agentName?: string
  lastMsg?: string
  lastMsgTime?: string
  unreadUser?: number
}

export interface CsMessage {
  id: string
  sessionId?: string
  senderType?: string
  senderId?: string
  senderName?: string
  content?: string
  createTime?: string
}

export const csApi = {
  mine: (clientSource = 'pc') => post<CsSession>('/api/cs/session/mine', { clientSource }),
  messages: (id: string, limit = 100) => get<CsMessage[]>(`/api/cs/session/${id}/messages`, { limit }),
  send: (id: string, content: string) => post<CsMessage>(`/api/cs/session/${id}/messages`, { content }),
  close: (id: string) => post<CsSession>(`/api/cs/session/${id}/close`),
}

/** 直连后端（含 context-path），避免被管理端 WebsocketFilter / 错误代理挡住 */
export function csUserWsUrl(userId: string | number) {
  const apiBase = String(import.meta.env.VITE_APP_API_BASE_URL || '').trim()
  const httpBase = apiBase || `${window.location.protocol}//${window.location.host}`
  const wsBase = httpBase.replace(/^https:/i, 'wss:').replace(/^http:/i, 'ws:')
  return `${wsBase.replace(/\/$/, '')}/csSocket/user/${userId}`
}

export function csAgentWsUrl(agentId: string | number) {
  const apiBase = String(import.meta.env.VITE_APP_API_BASE_URL || import.meta.env.VITE_GLOB_DOMAIN_URL || '').trim()
  const httpBase = apiBase || `${window.location.protocol}//${window.location.host}`
  const wsBase = httpBase.replace(/^https:/i, 'wss:').replace(/^http:/i, 'ws:')
  return `${wsBase.replace(/\/$/, '')}/csSocket/agent/${agentId}`
}
