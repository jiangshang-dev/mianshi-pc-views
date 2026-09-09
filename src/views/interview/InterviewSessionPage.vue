<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import { useRoute } from 'vue-router'
import { message } from 'ant-design-vue'
import { DownOutlined, SendOutlined } from '@ant-design/icons-vue'
import MarkdownView from '@/components/MarkdownView.vue'
import { streamInterview } from '@/api'
import { useUserStore } from '@/stores/user'

type ChatRow = {
  role: 'ai' | 'me'
  text: string
  thinking?: string
  phase?: 'thinking' | 'answer' | 'done' | 'error'
  streaming?: boolean
  thinkOpen?: boolean
}

const route = useRoute()
const userStore = useUserStore()
const sessionId = ref('')
const log = ref<ChatRow[]>([])
const input = ref('')
const started = ref(false)
const sending = ref(false)
const logEl = ref<HTMLElement | null>(null)
let abort: AbortController | null = null

function scrollLog() {
  void nextTick(() => {
    const el = logEl.value
    if (el) el.scrollTop = el.scrollHeight
  })
}

function toggleThink(index: number) {
  const cur = log.value[index]
  if (!cur) return
  log.value[index] = { ...cur, thinkOpen: !cur.thinkOpen }
}

function patchAi(index: number, row: Partial<ChatRow>) {
  const cur = log.value[index]
  if (!cur) return
  log.value[index] = { ...cur, ...row }
  scrollLog()
}

async function turn(action: string, messageText = '') {
  sending.value = true
  abort = new AbortController()
  const body: Record<string, unknown> = {
    sessionId: sessionId.value,
    userId: userStore.user?.id || '',
    role: route.query.role,
    level: route.query.level,
    difficulty: route.query.difficulty,
    focus: route.query.focus,
    interviewerTitle: route.query.interviewerTitle || '资深面试官',
    action,
    message: messageText,
    userDevice: 'PC Web',
    resumeId: route.query.resumeId || '',
    resumeFileName: route.query.resumeFileName || '',
    resumePreview: route.query.resumePreview || '',
  }
  if (action !== 'start' && messageText) log.value.push({ role: 'me', text: messageText })
  log.value.push({ role: 'ai', text: '', thinking: '', phase: 'thinking', streaming: true, thinkOpen: false })
  const aiIndex = log.value.length - 1
  scrollLog()
  try {
    await streamInterview(body, (snap) => {
      if (snap.sessionId) sessionId.value = snap.sessionId
      patchAi(aiIndex, {
        text: snap.markdown,
        thinking: snap.thinking,
        phase: snap.phase,
        streaming: snap.phase !== 'done' && snap.phase !== 'error',
      })
    }, abort.signal)
    const last = log.value[aiIndex]
    if (last) log.value[aiIndex] = { ...last, streaming: false }
  } catch (e) {
    patchAi(aiIndex, {
      text: log.value[aiIndex]?.text || (e as Error).message || '面试服务暂不可用',
      streaming: false,
    })
    message.error((e as Error).message)
  } finally {
    sending.value = false
    scrollLog()
  }
}

const roleLabel = computed(() => String(route.query.role || '未选择岗位'))
const difficultyLabel = computed(() => String(route.query.difficulty || route.query.level || '未选择难度'))
const roundLabel = computed(() => String(route.query.interviewerTitle || '初试面试官'))
const resumeLabel = computed(() => String(route.query.resumeFileName || '') || '未上传简历，将按岗位通用提问')

function begin() {
  if (started.value || sending.value) return
  started.value = true
  void turn('start')
}

async function send() {
  if (!input.value.trim() || sending.value) return
  const text = input.value.trim()
  input.value = ''
  await turn('chat', text)
}

onBeforeUnmount(() => abort?.abort())
</script>

<template>
  <div class="page-wrap">
    <div v-if="!started" class="ms-card prep">
      <h2>面试准备</h2>
      <p class="lead">先确认岗位与设备，准备好后再开始。点击开始后，面试官才会提问。</p>
      <div class="meta">
        <div><span>岗位方向</span><b>{{ roleLabel }}</b></div>
        <div><span>面试难度</span><b>{{ difficultyLabel }}</b></div>
        <div><span>面试轮次</span><b>{{ roundLabel }}</b></div>
        <div><span>简历</span><b>{{ resumeLabel }}</b></div>
      </div>
      <ul class="tips">
        <li>建议在安静环境作答，尽量结合项目经历。</li>
        <li>每轮回答完整后再发送，可随时结束并生成报告。</li>
        <li>面试官会先思考，再给出正式提问。</li>
      </ul>
      <button class="btn-primary btn-lg go" type="button" @click="begin">开始面试</button>
    </div>
    <div v-else class="ms-card box">
      <h2>模拟面试进行中</h2>
      <div ref="logEl" class="log">
        <div v-for="(item, idx) in log" :key="idx" :class="['row', item.role]">
          <b>{{ item.role === 'ai' ? '面试官' : '我' }}</b>
          <div v-if="item.role === 'ai'" class="ai-body">
            <div v-if="item.thinking || item.phase === 'thinking'" class="think-fold">
              <button class="think-hd" type="button" @click="toggleThink(idx)">
                <DownOutlined :class="{ open: item.thinkOpen }" />
                <span>{{ item.phase === 'thinking' ? '正在思考' : '思考过程' }}</span>
                <i v-if="item.phase === 'thinking' && !item.thinkOpen" class="caret" />
              </button>
              <div v-show="item.thinkOpen" class="think-bd">
                {{ item.thinking || '…' }}<i v-if="item.phase === 'thinking'" class="caret" />
              </div>
            </div>
            <p v-if="item.streaming && item.text" class="plain">{{ item.text }}<i class="caret" /></p>
            <p v-else-if="item.streaming && !item.thinking && item.phase !== 'thinking'" class="wait">面试官正在作答…<i class="caret" /></p>
            <MarkdownView v-else-if="item.text" :content="item.text" />
          </div>
          <div v-else class="me-body">{{ item.text }}</div>
        </div>
      </div>
      <div class="composer">
        <a-textarea v-model:value="input" :rows="3" :disabled="sending" placeholder="输入你的回答" @pressEnter.prevent="send" />
        <div class="ops">
          <button class="btn-secondary btn-md" type="button" :disabled="sending" @click="turn('finish')">结束并出报告</button>
          <button class="btn-primary btn-md" type="button" :disabled="sending" @click="send">
            <SendOutlined /> 发送
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.prep { padding: 32px 36px 36px; }
.lead { margin: 0 0 20px; color: var(--text-secondary); }
.meta {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
.meta div {
  background: var(--bg-yellow-light);
  border-radius: 12px;
  padding: 14px 16px;
}
.meta span { display: block; font-size: 12px; color: var(--text-muted); }
.meta b { display: block; margin-top: 4px; font-size: 15px; word-break: break-all; }
.tips { margin: 18px 0 24px; padding-left: 18px; color: var(--text-secondary); }
.tips li { margin: 6px 0; }
.go { width: 220px; height: 50px; }
.box { padding: 20px 24px 24px; }
h2 { margin: 0 0 16px; font-size: 20px; }
.log {
  min-height: 360px;
  max-height: 560px;
  overflow: auto;
  padding-right: 4px;
}
.row { margin-bottom: 18px; }
.row b { display: block; margin-bottom: 6px; font-size: 15px; }
.ai-body, .me-body { color: var(--text-main); line-height: 1.75; white-space: pre-wrap; word-break: break-word; }
.me-body {
  background: #f8fafc;
  padding: 10px 12px;
  border-radius: 10px;
}
.think-fold {
  margin: 0 0 10px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: #FAFBFC;
  overflow: hidden;
}
.think-hd {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 8px;
  border: 0;
  background: transparent;
  color: var(--text-muted);
  cursor: pointer;
  font-size: 13px;
  padding: 8px 12px;
  text-align: left;
}
.think-hd :deep(.anticon) {
  font-size: 11px;
  transition: transform 0.2s ease;
  transform: rotate(-90deg);
}
.think-hd :deep(.anticon.open) { transform: rotate(0deg); }
.think-bd {
  padding: 0 12px 10px 32px;
  color: var(--text-muted);
  font-size: 13px;
  line-height: 1.7;
  white-space: pre-wrap;
  max-height: 240px;
  overflow: auto;
}
.think, .wait { margin: 0; color: var(--text-muted); }
.plain { margin: 0; }
.caret {
  display: inline-block;
  width: 2px;
  height: 1em;
  margin-left: 3px;
  background: var(--primary);
  vertical-align: text-bottom;
  animation: blink 1s step-end infinite;
}
@keyframes blink {
  50% { opacity: 0; }
}
.ops { margin-top: 12px; display: flex; justify-content: flex-end; gap: 8px; }
</style>
