<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import { fileUrl, formatTime } from '@/utils/format'
import type { BlogComment } from '@/types/models'

const props = defineProps<{
  item: BlogComment
  depth?: number
  activeReplyId?: string
  sending?: boolean
}>()

const emit = defineEmits<{
  reply: [BlogComment]
  cancel: []
  submit: [text: string]
}>()

const maxDepth = 4
const draft = ref('')
const inputRef = ref<{ focus?: () => void } | null>(null)

const isActive = () => props.activeReplyId === props.item.id

watch(
  () => props.activeReplyId,
  async (id) => {
    if (id === props.item.id) {
      draft.value = ''
      await nextTick()
      inputRef.value?.focus?.()
    }
  },
)

function onSubmit() {
  const text = draft.value.trim()
  if (!text || props.sending) return
  emit('submit', text)
}
</script>

<template>
  <div class="cmt" :class="{ nested: (depth || 0) > 0 }">
    <div class="avatar">
      <img v-if="item.avatar" :src="fileUrl(item.avatar)" alt="" />
      <span v-else>{{ (item.nickname || '用').slice(0, 1) }}</span>
    </div>
    <div class="body">
      <div class="row">
        <b>{{ item.nickname || '用户' }}</b>
        <span v-if="item.replyToNickname" class="to">回复 {{ item.replyToNickname }}</span>
        <small>{{ formatTime(item.createTime) }}</small>
      </div>
      <p class="text">{{ item.content }}</p>
      <div v-if="item.hint" class="hint">{{ item.hint }}</div>
      <button
        type="button"
        class="reply"
        :class="{ on: isActive() }"
        @click="emit('reply', item)"
      >
        回复
      </button>

      <div v-if="isActive()" class="inline-box">
        <div class="inline-hd">
          <span>回复 <em>@{{ item.nickname || '用户' }}</em></span>
          <button type="button" class="cancel" @click="emit('cancel')">取消</button>
        </div>
        <a-textarea
          ref="inputRef"
          v-model:value="draft"
          :rows="3"
          :placeholder="`回复 @${item.nickname || '用户'}`"
          @pressEnter.ctrl="onSubmit"
        />
        <div class="inline-ft">
          <a-button type="primary" size="small" :loading="sending" @click="onSubmit">
            发布回复
          </a-button>
        </div>
      </div>

      <div v-if="item.replies?.length" class="children">
        <BlogCommentItem
          v-for="child in item.replies"
          :key="child.id"
          :item="child"
          :depth="Math.min((depth || 0) + 1, maxDepth)"
          :active-reply-id="activeReplyId"
          :sending="sending"
          @reply="emit('reply', $event)"
          @cancel="emit('cancel')"
          @submit="emit('submit', $event)"
        />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.cmt {
  display: flex;
  gap: 12px;
  padding: 14px 0;
  border-top: 1px solid #f1f5f9;
  &.nested {
    border-top-color: transparent;
    padding: 10px 0 4px;
  }
}
.avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #e8f1ff;
  color: #1677ff;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  flex-shrink: 0;
  font-size: 14px;
  font-weight: 600;
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}
.body { flex: 1; min-width: 0; }
.row {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 8px;
  b { font-size: 14px; color: #0f172a; }
  .to { font-size: 12px; color: #94a3b8; }
  small { font-size: 12px; color: #94a3b8; margin-left: auto; }
}
.text {
  margin: 6px 0 0;
  color: #334155;
  line-height: 1.65;
  white-space: pre-wrap;
  word-break: break-word;
}
.hint {
  margin-top: 4px;
  font-size: 12px;
  color: #f59e0b;
}
.reply {
  margin-top: 6px;
  border: 0;
  background: transparent;
  color: #64748b;
  font-size: 12px;
  cursor: pointer;
  padding: 0;
  &:hover,
  &.on { color: #1677ff; }
}
.inline-box {
  margin-top: 10px;
  padding: 12px;
  border: 1px solid #e8eef5;
  border-radius: 12px;
  background: #f8fafc;
}
.inline-hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 13px;
  color: #64748b;
  em {
    font-style: normal;
    color: #1677ff;
    font-weight: 600;
  }
}
.cancel {
  border: 0;
  background: transparent;
  color: #94a3b8;
  cursor: pointer;
  font-size: 12px;
  &:hover { color: #1677ff; }
}
.inline-ft {
  display: flex;
  justify-content: flex-end;
  margin-top: 8px;
}
.children {
  margin-top: 4px;
  padding-left: 8px;
  border-left: 2px solid #e8eef5;
}
</style>
