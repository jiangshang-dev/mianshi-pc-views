<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { message } from 'ant-design-vue'
import MarkdownView from '@/components/MarkdownView.vue'
import QuestionAiAssistant from '@/components/question/QuestionAiAssistant.vue'
import { questionApi } from '@/api'
import type { QuestionItem } from '@/types/models'

const route = useRoute()
const item = ref<QuestionItem | null>(null)
const loading = ref(true)

onMounted(async () => {
  try {
    item.value = await questionApi.detail(String(route.params.id))
  } catch (e) {
    message.error((e as Error).message)
  } finally {
    loading.value = false
  }
})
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
      </div>
    </a-spin>

    <QuestionAiAssistant
      v-if="item"
      :question-id="item.id"
      :title="item.title"
    />
  </div>
</template>

<style scoped>
.box { padding: 24px 28px 32px; }
h1 { margin: 12px 0 20px; }
h3 { margin-top: 28px; }
</style>
