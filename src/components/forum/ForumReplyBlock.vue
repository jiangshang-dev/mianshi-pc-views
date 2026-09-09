<script setup lang="ts">
import { computed } from 'vue'
import { LikeFilled, LikeOutlined } from '@ant-design/icons-vue'
import type { ForumReply } from '@/types/models'
import { fileUrl, fromNow } from '@/utils/format'
import { forumAvatarColor, forumIpLabel, forumNickInitial } from '@/utils/forumUi'

const props = withDefaults(
  defineProps<{
    reply: ForumReply
    compact?: boolean
    floor?: number
    depth?: number
  }>(),
  { compact: false, floor: 0, depth: 0 },
)

const emit = defineEmits<{
  reply: [ForumReply]
  like: [ForumReply]
  delete: [ForumReply]
  report: [ForumReply]
}>()

const hint = computed(() => {
  if (!props.reply.pending && !props.reply.rejected) return ''
  if (props.reply.rejectHint) return props.reply.rejectHint
  return props.reply.pending ? '审核中，仅自己可见' : '未通过审核'
})

const ipText = computed(() => forumIpLabel(props.reply.ipAddress))
const timeText = computed(() => fromNow(props.reply.createTime) || props.reply.createTime || '')
const metaLine = computed(() => {
  if (props.compact) return ipText.value
  return [timeText.value, ipText.value].filter(Boolean).join(' · ')
})
</script>

<template>
  <div class="reply" :class="{ compact }" :style="{ paddingLeft: depth > 0 ? `${depth * 14}px` : undefined }">
    <div v-if="!compact" class="head">
      <a-avatar :size="36" :src="fileUrl(reply.avatar)" :style="{ background: forumAvatarColor(reply.nickname) }">
        {{ forumNickInitial(reply.nickname) }}
      </a-avatar>
      <div class="who">
        <div class="name-row">
          <b>{{ reply.nickname || '用户' }}</b>
          <em v-if="reply.author">楼主</em>
          <i v-if="reply.featured">精华</i>
        </div>
        <span class="time">{{ timeText }}</span>
      </div>
      <span v-if="floor > 0" class="floor">{{ floor }}楼</span>
    </div>

    <div v-else class="compact-head">
      <div class="name-row">
        <b>{{ reply.nickname || '用户' }}</b>
        <em v-if="reply.author">楼主</em>
        <i v-if="reply.featured">精华</i>
        <template v-if="reply.replyToNickname">
          <span class="muted">回复</span>
          <span class="to">{{ reply.replyToNickname }}</span>
        </template>
      </div>
      <div class="compact-ops">
        <button v-if="reply.mine" type="button" class="danger" @click="emit('delete', reply)">删除</button>
        <button v-else type="button" class="ghost" @click="emit('report', reply)">举报</button>
        <button type="button" class="link" @click="emit('reply', reply)">回复</button>
      </div>
    </div>

    <p v-if="hint" class="hint">{{ hint }}</p>
    <p class="body">{{ reply.content }}</p>
    <div v-if="metaLine" class="meta">{{ metaLine }}</div>

    <div v-if="!compact" class="ops">
      <button type="button" class="like" :class="{ on: reply.liked }" @click="emit('like', reply)">
        <LikeFilled v-if="reply.liked" />
        <LikeOutlined v-else />
        <span>{{ reply.likeCount || 0 }}</span>
      </button>
      <button type="button" class="link" @click="emit('reply', reply)">回复</button>
      <button v-if="reply.mine" type="button" class="danger" @click="emit('delete', reply)">删除</button>
      <button v-else type="button" class="ghost" @click="emit('report', reply)">举报</button>
    </div>
  </div>
</template>

<style scoped>
.reply { padding: 14px 0; }
.reply + .reply { border-top: 1px solid var(--line); }
.compact { padding: 10px 0; }
.head { display: flex; align-items: flex-start; gap: 10px; }
.who { flex: 1; min-width: 0; }
.time, .floor, .muted, .meta, .ghost { color: var(--text-muted); font-size: 12px; }
.name-row {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  font-size: 14px;
}
.name-row b { font-weight: 600; color: var(--text-main); }
.name-row em, .name-row i {
  font-style: normal;
  font-size: 10px;
  height: 18px;
  padding: 0 5px;
  border-radius: 4px;
  display: inline-flex;
  align-items: center;
  color: #fff;
}
.name-row em { background: #2563EB; }
.name-row i { background: #D97706; }
.to { color: #6B7280; font-size: 12px; }
.compact-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.compact-ops { display: flex; gap: 12px; flex-shrink: 0; }
.hint {
  margin: 8px 0 0;
  font-size: 12px;
  color: #B45309;
}
.body {
  margin: 8px 0 0;
  font-size: 14px;
  line-height: 1.7;
  color: var(--text-main);
  white-space: pre-wrap;
  word-break: break-word;
}
.meta { margin-top: 6px; }
.ops {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-top: 10px;
}
button {
  border: 0;
  background: none;
  padding: 0;
  cursor: pointer;
  font: inherit;
}
.like {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: #9CA3AF;
  font-size: 12px;
}
.like.on { color: #2563EB; }
.link { color: #2563EB; font-size: 12px; }
.danger { color: #DC2626; font-size: 12px; }
.ghost { font-size: 12px; }
</style>
