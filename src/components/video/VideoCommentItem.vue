<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import {
  DeleteOutlined,
  DislikeFilled,
  DislikeOutlined,
  LikeFilled,
  LikeOutlined,
} from '@ant-design/icons-vue'
import { countText, fileUrl } from '@/utils/format'
import type { VideoComment } from '@/types/models'

const props = defineProps<{
  item: VideoComment
  depth?: number
  activeReplyId?: string
  sending?: boolean
}>()

const emit = defineEmits<{
  reply: [VideoComment]
  cancel: []
  submit: [text: string]
  vote: [VideoComment, number]
  remove: [VideoComment]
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

function relayVote(target: VideoComment, vote: number) {
  emit('vote', target, vote)
}
</script>

<template>
  <div class="vcmt" :class="{ nested: (depth || 0) > 0 }">
    <div class="avatar">
      <img v-if="item.avatar" :src="fileUrl(item.avatar)" alt="" />
      <span v-else>{{ (item.nickname || '用').slice(0, 1) }}</span>
    </div>
    <div class="main">
      <div class="head">
        <b>{{ item.nickname || '用户' }}</b>
        <span v-if="item.replyToNickname" class="to">回复 <em>@{{ item.replyToNickname }}</em></span>
      </div>
      <p class="text">{{ item.content }}</p>

      <div class="ops">
        <span class="time">{{ item.createTime }}</span>
        <button
          type="button"
          class="op"
          :class="{ on: item.myVote === 1 }"
          @click="emit('vote', item, 1)"
        >
          <LikeFilled v-if="item.myVote === 1" />
          <LikeOutlined v-else />
          <em v-if="(item.likeCount || 0) > 0">{{ countText(item.likeCount || 0) }}</em>
        </button>
        <button
          type="button"
          class="op"
          :class="{ on: item.myVote === -1 }"
          @click="emit('vote', item, -1)"
        >
          <DislikeFilled v-if="item.myVote === -1" />
          <DislikeOutlined v-else />
          <em v-if="(item.dislikeCount || 0) > 0">{{ countText(item.dislikeCount || 0) }}</em>
        </button>
        <button type="button" class="op" :class="{ on: isActive() }" @click="emit('reply', item)">
          回复
        </button>
        <button v-if="item.mine" type="button" class="op danger" @click="emit('remove', item)">
          <DeleteOutlined /> 删除
        </button>
      </div>

      <div v-if="isActive()" class="inline-box">
        <div class="inline-hd">
          <span>回复 <em>@{{ item.nickname || '用户' }}</em></span>
          <button type="button" class="cancel" @click="emit('cancel')">取消</button>
        </div>
        <a-textarea
          ref="inputRef"
          v-model:value="draft"
          :rows="3"
          :maxlength="500"
          :placeholder="`回复 @${item.nickname || '用户'}`"
          @pressEnter.ctrl="onSubmit"
        />
        <div class="inline-ft">
          <a-button type="primary" size="small" :loading="sending" @click="onSubmit">发布</a-button>
        </div>
      </div>

      <div v-if="item.replies?.length" class="children">
        <VideoCommentItem
          v-for="child in item.replies"
          :key="child.id"
          :item="child"
          :depth="Math.min((depth || 0) + 1, maxDepth)"
          :active-reply-id="activeReplyId"
          :sending="sending"
          @reply="emit('reply', $event)"
          @cancel="emit('cancel')"
          @submit="emit('submit', $event)"
          @vote="relayVote"
          @remove="emit('remove', $event)"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.vcmt {
  display: flex;
  gap: 12px;
  padding: 14px 0;
}
.vcmt + .vcmt { border-top: 1px solid #f1f5f9; }
.vcmt.nested { padding: 10px 0 2px; }
.avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: linear-gradient(145deg, #dbeafe, #eff6ff);
  color: #1e80ff;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  flex-shrink: 0;
  font-size: 14px;
  font-weight: 600;
}
.avatar img { width: 100%; height: 100%; object-fit: cover; }
.main { flex: 1; min-width: 0; }
.head { display: flex; align-items: baseline; flex-wrap: wrap; gap: 6px; }
.head b { font-size: 13px; color: #1f2d3d; font-weight: 600; }
.head .to { font-size: 12px; color: #94a3b8; }
.head .to em { font-style: normal; color: #1e80ff; }
.text {
  margin: 6px 0 0;
  color: #1f2d3d;
  font-size: 14px;
  line-height: 1.7;
  white-space: pre-wrap;
  word-break: break-word;
}
.ops {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
  margin-top: 6px;
  font-size: 12px;
  color: #94a3b8;
}
.op {
  border: 0;
  background: transparent;
  padding: 0;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: #8592a6;
  font-size: 12px;
  cursor: pointer;
  transition: color 0.15s ease;
}
.op:hover { color: #1e80ff; }
.op.on { color: #1e80ff; font-weight: 600; }
.op em { font-style: normal; }
.op.danger:hover { color: #f5222d; }
.time { color: #b0bccd; }
.inline-box {
  margin-top: 10px;
  padding: 12px;
  border-radius: 10px;
  background: #f7f9fc;
  border: 1px solid #eef2f7;
}
.inline-hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 12px;
  color: #64748b;
}
.inline-hd em { font-style: normal; color: #1e80ff; font-weight: 600; }
.cancel {
  border: 0;
  background: transparent;
  color: #94a3b8;
  font-size: 12px;
  cursor: pointer;
}
.cancel:hover { color: #1e80ff; }
.inline-ft { display: flex; justify-content: flex-end; margin-top: 8px; }
.children { margin-top: 4px; }
</style>
