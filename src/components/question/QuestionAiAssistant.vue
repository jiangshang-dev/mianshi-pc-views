<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import {
  CloseOutlined,
  DownOutlined,
  RobotOutlined,
  SendOutlined,
} from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import MarkdownView from '@/components/MarkdownView.vue'
import { streamQuestionAi } from '@/api'
import { useUserStore } from '@/stores/user'
import type { AiStreamSnapshot } from '@/utils/sse'

type ChatMsg = {
  role: 'user' | 'ai'
  text: string
  thinking?: string
  phase?: AiStreamSnapshot['phase']
  streaming?: boolean
  thinkOpen?: boolean
}

const props = defineProps<{
  questionId: string
  title: string
}>()

const userStore = useUserStore()
const open = ref(false)
const input = ref('请结合这道题讲讲面试怎么答')
const asking = ref(false)
const messages = ref<ChatMsg[]>([])
const listEl = ref<HTMLElement | null>(null)
let abort: AbortController | null = null

watch(open, (v) => {
  if (v) void nextTick(scrollBottom)
})

function scrollBottom() {
  const el = listEl.value
  if (el) el.scrollTop = el.scrollHeight
}

function toggle() {
  open.value = !open.value
}

function close() {
  open.value = false
}

function toggleThink(idx: number) {
  const item = messages.value[idx]
  if (!item) return
  item.thinkOpen = !item.thinkOpen
}

async function send() {
  const text = input.value.trim()
  if (!text || asking.value) return
  messages.value.push({ role: 'user', text })
  const aiIdx = messages.value.length
  messages.value.push({
    role: 'ai',
    text: '',
    thinking: '',
    phase: 'thinking',
    streaming: true,
    thinkOpen: false,
  })
  input.value = ''
  asking.value = true
  abort?.abort()
  abort = new AbortController()
  await nextTick(scrollBottom)
  try {
    await streamQuestionAi(
      {
        questionId: props.questionId,
        title: props.title,
        message: text,
        userId: userStore.user?.id || '',
        userDevice: 'PC Web',
      },
      (_md, snap) => {
        if (!snap) return
        const item = messages.value[aiIdx]
        if (!item) return
        item.text = snap.markdown
        item.thinking = snap.thinking
        item.phase = snap.phase
        item.streaming = snap.phase !== 'done' && snap.phase !== 'error'
        void nextTick(scrollBottom)
      },
      abort.signal,
    )
    const item = messages.value[aiIdx]
    if (item) {
      item.streaming = false
      if (!item.text && !item.thinking) item.text = '暂时没有生成内容，请稍后再试'
    }
  } catch (e) {
    if ((e as Error).name === 'AbortError') return
    const item = messages.value[aiIdx]
    if (item) {
      item.streaming = false
      item.phase = 'error'
      item.text = (e as Error).message || 'AI 服务暂不可用'
    } else {
      message.error((e as Error).message)
    }
  } finally {
    asking.value = false
    await nextTick(scrollBottom)
  }
}

onBeforeUnmount(() => abort?.abort())
</script>

<template>
  <div class="ai-fab-wrap">
    <button type="button" class="fab" :class="{ open }" title="问 AI" @click="toggle">
      <RobotOutlined v-if="!open" />
      <CloseOutlined v-else />
      <span v-if="!open">问 AI</span>
    </button>

    <transition name="panel">
      <div v-if="open" class="panel" role="dialog" aria-label="AI 问答">
        <header class="hd">
          <div>
            <strong>码上 Offer AI</strong>
            <p>结合本题帮你梳理面试答法</p>
          </div>
          <button type="button" class="x" @click="close"><CloseOutlined /></button>
        </header>

        <div ref="listEl" class="list">
          <div class="welcome">
            <b>你好，我是面试助手</b>
            <p>可以问答题思路、追问点、对比答法。回答前会先思考，思考过程默认折叠。</p>
          </div>

          <div v-for="(item, idx) in messages" :key="idx" :class="['msg', item.role]">
            <template v-if="item.role === 'user'">
              <div class="bubble me">{{ item.text }}</div>
            </template>
            <template v-else>
              <div class="bubble ai">
                <div v-if="item.thinking || item.phase === 'thinking'" class="think-fold">
                  <button class="think-hd" type="button" @click="toggleThink(idx)">
                    <DownOutlined :class="{ open: item.thinkOpen }" />
                    <span>{{ item.phase === 'thinking' && item.streaming ? '正在思考' : '思考过程' }}</span>
                    <i v-if="item.phase === 'thinking' && item.streaming && !item.thinkOpen" class="caret" />
                  </button>
                  <div v-show="item.thinkOpen" class="think-bd">
                    {{ item.thinking || '…' }}
                    <i v-if="item.phase === 'thinking' && item.streaming" class="caret" />
                  </div>
                </div>

                <div v-if="item.text" class="answer">
                  <MarkdownView :content="item.text" />
                  <i v-if="item.streaming && item.phase === 'answer'" class="caret" />
                </div>
                <p v-else-if="item.streaming" class="wait">
                  {{ item.phase === 'thinking' ? '思考中…' : '正在生成回答…' }}
                  <i class="caret" />
                </p>
              </div>
            </template>
          </div>
        </div>

        <footer class="ft">
          <a-textarea
            v-model:value="input"
            :rows="2"
            :disabled="asking"
            placeholder="输入你的问题，例如：面试官会怎么追问？"
            @pressEnter.prevent="send"
          />
          <button type="button" class="send" :disabled="asking || !input.trim()" @click="send">
            <SendOutlined />
          </button>
        </footer>
      </div>
    </transition>
  </div>
</template>

<style scoped lang="scss">
.ai-fab-wrap {
  position: fixed;
  right: 28px;
  bottom: 36px;
  z-index: 80;
}
.fab {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-width: 56px;
  height: 56px;
  padding: 0 18px;
  border: 0;
  border-radius: 999px;
  background: linear-gradient(135deg, #1677ff, #3b82f6);
  color: #fff;
  font-size: 15px;
  font-weight: 650;
  cursor: pointer;
  box-shadow: 0 12px 32px rgba(22, 119, 255, 0.35);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 16px 36px rgba(22, 119, 255, 0.42);
  }
  &.open {
    width: 56px;
    padding: 0;
  }
  :deep(.anticon) { font-size: 20px; }
}
.panel {
  position: absolute;
  right: 0;
  bottom: 72px;
  width: min(420px, calc(100vw - 32px));
  height: min(640px, calc(100vh - 120px));
  display: flex;
  flex-direction: column;
  background: #fff;
  border: 1px solid #e8eef5;
  border-radius: 20px;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.18);
  overflow: hidden;
}
.panel-enter-active,
.panel-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.panel-enter-from,
.panel-leave-to {
  opacity: 0;
  transform: translateY(12px) scale(0.98);
}
.hd {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 16px 12px;
  background: linear-gradient(180deg, #eff6ff, #fff);
  border-bottom: 1px solid #f1f5f9;
  strong {
    display: block;
    font-size: 16px;
    color: #0f172a;
  }
  p {
    margin: 4px 0 0;
    font-size: 12px;
    color: #64748b;
  }
}
.x {
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: #64748b;
  cursor: pointer;
  &:hover { background: #f1f5f9; color: #0f172a; }
}
.list {
  flex: 1;
  overflow: auto;
  padding: 12px 14px 8px;
}
.welcome {
  margin-bottom: 14px;
  padding: 12px 14px;
  border-radius: 14px;
  background: #f8fafc;
  b { font-size: 14px; color: #0f172a; }
  p {
    margin: 6px 0 0;
    font-size: 13px;
    color: #64748b;
    line-height: 1.6;
  }
}
.msg {
  display: flex;
  margin-bottom: 12px;
  &.user { justify-content: flex-end; }
  &.ai { justify-content: flex-start; }
}
.bubble {
  max-width: 92%;
  border-radius: 14px;
  line-height: 1.65;
  word-break: break-word;
  &.me {
    padding: 10px 12px;
    background: #1677ff;
    color: #fff;
    white-space: pre-wrap;
  }
  &.ai {
    padding: 10px 12px;
    background: #f8fafc;
    border: 1px solid #eef2f7;
    color: #0f172a;
  }
}
.think-fold {
  margin: 0 0 8px;
  border: 1px solid #e8eef5;
  border-radius: 10px;
  background: #fff;
  overflow: hidden;
}
.think-hd {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 8px;
  border: 0;
  background: transparent;
  color: #94a3b8;
  cursor: pointer;
  font-size: 12px;
  padding: 8px 10px;
  text-align: left;
  :deep(.anticon) {
    font-size: 10px;
    transition: transform 0.2s ease;
    transform: rotate(-90deg);
  }
  :deep(.anticon.open) { transform: rotate(0deg); }
}
.think-bd {
  padding: 0 10px 10px 28px;
  color: #94a3b8;
  font-size: 12px;
  line-height: 1.7;
  white-space: pre-wrap;
  max-height: 180px;
  overflow: auto;
}
.answer :deep(p:first-child) { margin-top: 0; }
.wait {
  margin: 0;
  color: #94a3b8;
  font-size: 13px;
}
.caret {
  display: inline-block;
  width: 2px;
  height: 1em;
  margin-left: 3px;
  background: #1677ff;
  vertical-align: text-bottom;
  animation: blink 1s step-end infinite;
}
@keyframes blink { 50% { opacity: 0; } }
.ft {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  padding: 12px;
  border-top: 1px solid #f1f5f9;
  background: #fff;
  :deep(textarea) {
    border-radius: 12px;
    resize: none;
  }
}
.send {
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  border: 0;
  border-radius: 12px;
  background: #1677ff;
  color: #fff;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
  &:not(:disabled):hover { background: #0f6bef; }
}
</style>
