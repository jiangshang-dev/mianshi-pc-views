<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { UploadOutlined } from '@ant-design/icons-vue'
import TagPill from '@/components/ui/TagPill.vue'
import { interviewApi, resumeApi } from '@/api'
import { useUserStore } from '@/stores/user'
import type { InterviewOptionItem, InterviewOptions, ResumeInfo } from '@/types/models'

const router = useRouter()
const userStore = useUserStore()
const options = ref<InterviewOptions>({})
const resume = ref<ResumeInfo | null>(null)
const uploading = ref(false)
const fileRef = ref<HTMLInputElement | null>(null)
const form = reactive({ role: '', level: '', difficulty: '' })

const fallbackRoles: InterviewOptionItem[] = [
  { name: '测试开发', interviewerTitle: '资深测试开发面试官', focusModules: '测试框架、自动化、质量保障', isDefault: 1 },
  { name: '前端', interviewerTitle: '资深前端面试官', focusModules: 'Vue/React、工程化、性能优化' },
  { name: 'AI 应用开发', interviewerTitle: '资深 AI 应用面试官', focusModules: 'LLM、RAG、Agent' },
  { name: '高级 Java', interviewerTitle: '资深 Java 面试官', focusModules: 'Java、并发、JVM' },
  { name: 'Java 后端', interviewerTitle: '资深 Java 后端面试官', focusModules: 'Spring、微服务、数据库' },
]
const fallbackLevels: InterviewOptionItem[] = [
  { name: '应届' },
  { name: '1～3 年', isDefault: 1 },
  { name: '3～5 年' },
  { name: '5 年以上' },
]
const fallbackDiffs: InterviewOptionItem[] = [
  { name: '简单' },
  { name: '中等', isDefault: 1 },
  { name: '困难' },
  { name: '大厂' },
]

const roles = computed(() => (options.value.roles?.length ? options.value.roles : fallbackRoles))
const levels = computed(() => (options.value.levels?.length ? options.value.levels : fallbackLevels))
const diffs = computed(() => (options.value.difficulties?.length ? options.value.difficulties : fallbackDiffs))

const currentRole = computed(() => roles.value.find((r) => optName(r) === form.role))
const interviewerTitle = computed(
  () => currentRole.value?.interviewerTitle || (form.role ? `资深${form.role}面试官` : '资深面试官'),
)
const focusText = computed(() => {
  const mods = (currentRole.value?.focusModules || '')
    .split(/[,，、]/)
    .map((s) => s.trim())
    .filter(Boolean)
  return mods.length ? mods.join('、') : '岗位核心技能、系统设计、简历项目深挖'
})
const resumeParsed = computed(() => {
  const text = (resume.value?.textPreview || resume.value?.textContent || '').trim()
  if (!text) return false
  return !/解析中|暂未解析|占位|请稍后/.test(text)
})

function optName(item: InterviewOptionItem) {
  return item.name || item.code || ''
}

function pickDefault(list: InterviewOptionItem[]) {
  return list.find((i) => i.isDefault === 1) || list[0]
}

function ensureLogin(redirect = '/ai-interview') {
  if (userStore.loggedIn) return true
  router.push({ path: '/login', query: { redirect } })
  return false
}

function start() {
  if (!ensureLogin()) return
  if (!form.role) return message.warning('请选择岗位')
  if (!form.level) return message.warning('请选择工作经验')
  if (!form.difficulty) return message.warning('请选择面试难度')
  const loc = router.resolve({
    path: '/interview/session',
    query: {
      role: form.role,
      level: form.level,
      difficulty: form.difficulty,
      focus: focusText.value,
      interviewerTitle: interviewerTitle.value,
      resumeId: resume.value?.id || '',
      resumeFileName: resume.value?.fileName || '',
      resumePreview: (resume.value?.textPreview || resume.value?.textContent || '').slice(0, 2000),
    },
  })
  const link = document.createElement('a')
  link.href = loc.href
  link.target = '_blank'
  link.rel = 'noopener noreferrer'
  document.body.appendChild(link)
  link.click()
  link.remove()
}

async function onFile(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  if (!ensureLogin()) return
  if (file.size > 10 * 1024 * 1024) return message.warning('文件不超过 10MB')
  const uid = userStore.user?.id
  if (!uid) return message.warning('请先登录后再上传简历')
  uploading.value = true
  try {
    resume.value = await resumeApi.upload(uid, file)
    message.success(resume.value?.fileName ? `简历已上传：${resume.value.fileName}` : '简历已上传')
  } catch (err) {
    const msg = (err as Error).message || '上传失败'
    message.error(/NoSuchMethodError|Handler dispatch|Tika|PDF2XHTML/i.test(msg) ? '简历上传失败，请稍后重试或换一份 PDF/Word' : msg)
  } finally {
    uploading.value = false
    if (fileRef.value) fileRef.value.value = ''
  }
}

onMounted(async () => {
  options.value = await interviewApi.options().catch(() => ({}))
  form.role = optName(pickDefault(roles.value))
  form.level = optName(pickDefault(levels.value))
  form.difficulty = optName(pickDefault(diffs.value))
  if (userStore.loggedIn && userStore.user?.id) {
    resume.value = await resumeApi.current(userStore.user.id).catch(() => null)
  }
})
</script>

<template>
  <div class="page-wrap page">
    <h1>AI 面试</h1>

    <section class="ms-card block">
      <h2>选择岗位</h2>
      <div class="pills">
        <TagPill
          v-for="item in roles"
          :key="optName(item)"
          :active="form.role === optName(item)"
          @click="form.role = optName(item)"
        >{{ optName(item) }}</TagPill>
      </div>
    </section>

    <section class="ms-card block">
      <h2>工作经验</h2>
      <div class="pills">
        <TagPill
          v-for="item in levels"
          :key="optName(item)"
          :active="form.level === optName(item)"
          @click="form.level = optName(item)"
        >{{ optName(item) }}</TagPill>
      </div>
    </section>

    <section class="ms-card block">
      <h2>面试难度</h2>
      <div class="pills">
        <TagPill
          v-for="item in diffs"
          :key="optName(item)"
          :active="form.difficulty === optName(item)"
          @click="form.difficulty = optName(item)"
        >{{ optName(item) }}</TagPill>
      </div>
    </section>

    <section class="ms-card summary">
      <div class="sum-hd">
        <h2>模拟面试</h2>
        <span v-if="userStore.member?.member" class="vip">{{ userStore.member.planName || '会员' }}</span>
      </div>
      <p class="soon">即将开始：{{ form.role }} · {{ form.level }} · {{ form.difficulty }}</p>
      <p class="interviewer">面试官：{{ interviewerTitle }}</p>
      <p class="focus">考察方向：{{ focusText }}</p>

      <div class="resume">
        <template v-if="!userStore.loggedIn">
          <p class="muted">登录后可使用云端简历，面试官会结合项目经历提问</p>
          <button class="link" type="button" @click="ensureLogin()">去登录</button>
        </template>
        <template v-else-if="resume?.fileName">
          <button class="link" type="button" @click="fileRef?.click()">{{ resume.fileName }}</button>
          <p v-if="!resumeParsed" class="warn">云端正在解析这份文件，解析完成后面试官会围绕项目亮点追问</p>
          <p v-else class="muted">将使用当前简历开展模拟面试</p>
        </template>
        <template v-else>
          <p class="warn">尚未上传简历，建议先上传后再开始</p>
          <button class="btn-secondary btn-sm" type="button" :disabled="uploading" @click="fileRef?.click()">
            <UploadOutlined /> {{ uploading ? '上传中…' : '上传简历' }}
          </button>
        </template>
      </div>

      <p class="support">支持文字对话；自动追问并生成面试报告。内容由 AI 生成，仅供练习参考。</p>
      <button class="btn-primary btn-lg go" type="button" @click="start">开始面试</button>
    </section>

    <input ref="fileRef" type="file" accept=".pdf,.doc,.docx,.txt,.md" hidden @change="onFile" />
  </div>
</template>

<style scoped>
.page {
  max-width: 820px;
  padding: 24px 0 48px;
}
h1 {
  margin: 0 0 16px;
  font-size: 24px;
  font-weight: 700;
}
.block, .summary {
  padding: 18px 20px;
  margin-bottom: 12px;
}
.block h2, .summary h2 {
  margin: 0 0 12px;
  font-size: 16px;
  font-weight: 650;
}
.pills { display: flex; flex-wrap: wrap; gap: 8px; }
.sum-hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.vip {
  height: 22px;
  padding: 0 8px;
  border-radius: 6px;
  background: #FFF1C8;
  color: #9A6700;
  font-size: 12px;
  font-weight: 650;
  display: inline-flex;
  align-items: center;
}
.soon, .focus, .support, .muted { margin: 0 0 8px; font-size: 13px; color: var(--text-muted); line-height: 1.6; }
.interviewer { margin: 0 0 8px; font-size: 13px; color: var(--orange-soft); font-weight: 600; }
.focus { color: var(--text-secondary); }
.resume {
  margin: 12px 0 10px;
  padding-top: 12px;
  border-top: 1px solid var(--line);
}
.warn { margin: 0 0 8px; font-size: 13px; color: #D97706; }
.link {
  border: 0;
  background: none;
  padding: 0;
  color: var(--orange-soft);
  cursor: pointer;
  font: inherit;
  font-size: 13px;
  font-weight: 600;
}
.support { margin-top: 4px; }
.go { width: 100%; margin-top: 8px; }
</style>
