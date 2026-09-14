<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import { CustomerServiceOutlined, CloseOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import { useRouter } from 'vue-router'
import { csApi, csUserWsUrl, type CsMessage, type CsSession } from '@/api/cs'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const router = useRouter()

const open = ref(false)
const loading = ref(false)
const sending = ref(false)
const session = ref<CsSession | null>(null)
const messages = ref<CsMessage[]>([])
const draft = ref('')
const msgBox = ref<HTMLElement | null>(null)
const connected = ref(false)
const pollOk = ref(false)
let pollTimer: number | undefined
let ws: WebSocket | null = null
let pingTimer: number | undefined
let reconnectTimer: number | undefined
let lastSyncKey = ''

const title = computed(() => {
  if (!session.value) return '在线客服'
  if (Number(session.value.status) === 2) return '会话已结束'
  if (session.value.agentName || Number(session.value.status) === 1) return '在线客服'
  return '客服排队中'
})

const linkText = computed(() => {
  if (connected.value) return '实时已连接'
  if (pollOk.value) return '已同步（轮询）'
  return '连接中…'
})

function displaySender(m: CsMessage) {
  if (m.senderType === 'agent') return '在线客服'
  return m.senderName || m.senderType || ''
}

function displayContent(m: CsMessage) {
  const text = String(m.content || '')
  if (m.senderType === 'system') {
    return text.replace(/客服「[^」]+」已接入/g, '在线客服已接入')
  }
  return text
}

async function toggle() {
  if (!userStore.loggedIn) {
    message.info('请先登录后再咨询客服')
    router.push({ path: '/login', query: { redirect: router.currentRoute.value.fullPath } })
    return
  }
  open.value = !open.value
  if (open.value) {
    await boot()
  } else {
    teardown()
  }
}

async function boot() {
  loading.value = true
  try {
    if (!userStore.user?.id) {
      await userStore.bootstrap()
    }
    if (!userStore.user?.id) {
      throw new Error('无法获取用户信息，请重新登录')
    }
    session.value = await csApi.mine('pc')
    messages.value = (await csApi.messages(session.value.id)) || []
    lastSyncKey = syncKey(messages.value)
    pollOk.value = true
    await scrollBottom()
    startPoll()
    connectWs()
  } catch (e) {
    message.error((e as Error).message || '打开客服失败')
  } finally {
    loading.value = false
  }
}

function syncKey(list: CsMessage[]) {
  return `${list.length}|${list.map((m) => m.id).join(',')}`
}

function startPoll() {
  stopPoll()
  pollTimer = window.setInterval(() => {
    void pollOnce()
  }, 2500)
}

function stopPoll() {
  window.clearInterval(pollTimer)
  pollTimer = undefined
}

async function pollOnce() {
  if (!open.value || !session.value?.id) return
  try {
    const list = (await csApi.messages(session.value.id)) || []
    pollOk.value = true
    const key = syncKey(list)
    if (key === lastSyncKey) return
    const grew = list.length > messages.value.length
    lastSyncKey = key
    messages.value = list
    if (grew) await scrollBottom()
  } catch {
    /* 保持上次状态 */
  }
}

function connectWs() {
  teardownWs(false)
  const uid = userStore.user?.id
  if (!uid) {
    connected.value = false
    return
  }
  const url = csUserWsUrl(uid)
  try {
    ws = new WebSocket(url)
  } catch {
    connected.value = false
    scheduleReconnect()
    return
  }
  ws.onopen = () => {
    connected.value = true
  }
  ws.onerror = () => {
    connected.value = false
  }
  ws.onclose = () => {
    connected.value = false
    if (open.value) scheduleReconnect()
  }
  ws.onmessage = async (ev) => {
    try {
      const data = JSON.parse(String(ev.data))
      if (data.type === 'pong') return
      if (data.session) session.value = data.session
      if (data.type === 'chat' && data.message) {
        if (!messages.value.find((m) => m.id === data.message.id)) {
          messages.value.push(data.message)
          lastSyncKey = syncKey(messages.value)
          await scrollBottom()
        }
      }
    } catch {
      /* ignore */
    }
  }
  pingTimer = window.setInterval(() => {
    if (ws && ws.readyState === WebSocket.OPEN) ws.send('ping')
  }, 25000)
}

function scheduleReconnect() {
  window.clearTimeout(reconnectTimer)
  reconnectTimer = window.setTimeout(() => {
    if (open.value && !connected.value) connectWs()
  }, 5000)
}

function teardownWs(clearReconnect = true) {
  window.clearInterval(pingTimer)
  pingTimer = undefined
  if (clearReconnect) {
    window.clearTimeout(reconnectTimer)
    reconnectTimer = undefined
  }
  if (ws) {
    ws.onclose = null
    try {
      ws.close()
    } catch {
      /* ignore */
    }
  }
  ws = null
  connected.value = false
}

function teardown() {
  stopPoll()
  teardownWs(true)
  pollOk.value = false
}

async function send() {
  const text = draft.value.trim()
  if (!text || !session.value || sending.value) return
  if (Number(session.value.status) === 2) {
    message.warning('会话已结束，请重新打开客服')
    return
  }
  sending.value = true
  try {
    const msg = await csApi.send(session.value.id, text)
    draft.value = ''
    if (!messages.value.find((m) => m.id === msg.id)) messages.value.push(msg)
    lastSyncKey = syncKey(messages.value)
    await scrollBottom()
  } catch (e) {
    message.error((e as Error).message || '发送失败')
  } finally {
    sending.value = false
  }
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    void send()
  }
}

async function scrollBottom() {
  await nextTick()
  if (msgBox.value) msgBox.value.scrollTop = msgBox.value.scrollHeight
}

onBeforeUnmount(() => teardown())
</script>

<template>
  <div class="cs-dock">
    <button class="fab" type="button" @click="toggle" :title="open ? '关闭客服' : '在线客服'">
      <CloseOutlined v-if="open" />
      <CustomerServiceOutlined v-else />
    </button>

    <div v-if="open" class="panel">
      <div class="panel-hd">
        <div>
          <div class="panel-title">{{ title }}</div>
          <div class="panel-sub">{{ linkText }}</div>
        </div>
        <button class="icon-btn" type="button" @click="open = false; teardown()">
          <CloseOutlined />
        </button>
      </div>
      <div class="panel-bd" ref="msgBox">
        <div v-if="loading" class="hint">正在接入客服…</div>
        <div v-for="m in messages" :key="m.id" class="msg" :class="m.senderType">
          <div class="meta">{{ displaySender(m) }}</div>
          <div class="bubble">{{ displayContent(m) }}</div>
        </div>
      </div>
      <div class="panel-ft">
        <textarea
          v-model="draft"
          rows="2"
          placeholder="请描述您的问题…"
          @keydown="onKey"
        />
        <button class="send" type="button" :disabled="sending || !draft.trim()" @click="send">发送</button>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.cs-dock {
  position: fixed;
  right: 22px;
  bottom: 88px;
  z-index: 1200;
}
.fab {
  width: 52px;
  height: 52px;
  border: none;
  border-radius: 50%;
  background: #2563eb;
  color: #fff;
  box-shadow: 0 10px 24px rgba(37, 99, 235, 0.35);
  cursor: pointer;
  font-size: 22px;
  display: grid;
  place-items: center;
}
.fab:hover {
  background: #1d4ed8;
}
.panel {
  position: absolute;
  right: 0;
  bottom: 64px;
  width: min(360px, calc(100vw - 32px));
  height: 480px;
  background: #fff;
  border-radius: 14px;
  box-shadow: 0 18px 48px rgba(15, 23, 42, 0.18);
  border: 1px solid #e5e7eb;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.panel-hd {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 14px;
  background: linear-gradient(135deg, #2563eb, #3b82f6);
  color: #fff;
}
.panel-title {
  font-weight: 700;
}
.panel-sub {
  font-size: 12px;
  opacity: 0.9;
  margin-top: 2px;
}
.icon-btn {
  border: none;
  background: transparent;
  color: #fff;
  cursor: pointer;
  font-size: 16px;
}
.panel-bd {
  flex: 1;
  overflow: auto;
  padding: 12px;
  background: #f8fafc;
}
.hint {
  color: #94a3b8;
  text-align: center;
  margin-top: 40px;
}
.msg {
  margin-bottom: 10px;
}
.msg .meta {
  font-size: 11px;
  color: #94a3b8;
  margin-bottom: 4px;
}
.msg .bubble {
  display: inline-block;
  max-width: 88%;
  padding: 8px 10px;
  border-radius: 10px;
  background: #fff;
  border: 1px solid #e2e8f0;
  white-space: pre-wrap;
  word-break: break-word;
  font-size: 13px;
  line-height: 1.5;
}
.msg.user {
  text-align: right;
}
.msg.user .bubble {
  background: #2563eb;
  color: #fff;
  border-color: #2563eb;
}
.msg.agent .bubble {
  background: #ecfdf5;
  border-color: #a7f3d0;
}
.msg.system .bubble {
  background: transparent;
  border: none;
  color: #64748b;
  padding: 0;
}
.panel-ft {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 8px;
  padding: 10px;
  border-top: 1px solid #e5e7eb;
  background: #fff;
}
.panel-ft textarea {
  resize: none;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 8px 10px;
  font: inherit;
  outline: none;
}
.panel-ft textarea:focus {
  border-color: #2563eb;
}
.send {
  border: none;
  border-radius: 8px;
  background: #2563eb;
  color: #fff;
  padding: 0 14px;
  cursor: pointer;
}
.send:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
