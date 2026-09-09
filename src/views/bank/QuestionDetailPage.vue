<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { message } from 'ant-design-vue'
import MarkdownView from '@/components/MarkdownView.vue'
import { questionApi, streamQuestionAi } from '@/api'
import { useUserStore } from '@/stores/user'
import type { QuestionItem } from '@/types/models'

const route = useRoute()
const userStore = useUserStore()
const item = ref<QuestionItem | null>(null)
const loading = ref(true)
const asking = ref(false)
const question = ref('请结合这道题讲讲面试怎么答')
const reply = ref('')

onMounted(async () => {
  try {
    item.value = await questionApi.detail(String(route.params.id))
  } catch (e) {
    message.error((e as Error).message)
  } finally {
    loading.value = false
  }
})

async function ask() {
  if (!item.value) return
  asking.value = true
  reply.value = ''
  try {
    await streamQuestionAi({
      questionId: item.value.id,
      title: item.value.title,
      message: question.value,
      userId: userStore.user?.id || '',
      userDevice: 'PC Web',
    }, (text) => { reply.value = text })
  } catch (e) {
    message.error((e as Error).message)
  } finally {
    asking.value = false
  }
}
</script>

<template>
  <div class="page-wrap">
    <a-spin :spinning="loading">
      <div v-if="item" class="ms-card box">
        <a-tag>{{ item.categoryName }}</a-tag>
        <h1>{{ item.title }}</h1>
        <h3>参考答案</h3>
        <MarkdownView :content="item.answer" />
        <h3 v-if="item.interviewAnswer">面试答法</h3>
        <MarkdownView v-if="item.interviewAnswer" :content="item.interviewAnswer" />
        <div class="ai">
          <h3>问 AI</h3>
          <a-textarea v-model:value="question" :rows="3" />
          <a-button type="primary" :loading="asking" style="margin-top: 12px" @click="ask">发送</a-button>
          <MarkdownView v-if="reply" :content="reply" />
          <span v-if="asking" class="caret" />
        </div>
      </div>
    </a-spin>
  </div>
</template>

<style scoped>
.box { padding: 24px 28px 32px; }
h1 { margin: 12px 0 20px; }
h3 { margin-top: 28px; }
.ai { margin-top: 32px; padding-top: 16px; border-top: 1px solid #f3f4f6; }
.caret {
  display: inline-block;
  width: 2px;
  height: 1em;
  margin-left: 4px;
  background: var(--primary);
  animation: blink 1s step-end infinite;
  vertical-align: text-bottom;
}
@keyframes blink { 50% { opacity: 0; } }
</style>
