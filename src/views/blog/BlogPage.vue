<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { EditOutlined } from '@ant-design/icons-vue'
import ArticleCard from '@/components/ui/ArticleCard.vue'
import TagPill from '@/components/ui/TagPill.vue'
import { blogApi } from '@/api'
import { countText, fileUrl } from '@/utils/format'
import type { BlogArticle, BlogCategory } from '@/types/models'

const router = useRouter()
const cats = ref<BlogCategory[]>([])
const current = ref('recommend')
const list = ref<BlogArticle[]>([])
const latest = ref<BlogArticle[]>([])
const loading = ref(false)
const keyword = ref('')

const visibleCats = computed(() => cats.value)

async function load(id: string, keepKeyword = true) {
  current.value = id
  if (!keepKeyword) keyword.value = ''
  loading.value = true
  try {
    const page = await blogApi.articles({
      categoryId: id || undefined,
      q: keyword.value.trim() || undefined,
      pageNo: 1,
      pageSize: 20,
    })
    list.value = page.records || []
  } catch {
    list.value = []
  } finally {
    loading.value = false
  }
}

function selectCat(id: string) {
  void load(id, false)
}

function search() {
  void load(current.value, true)
}

onMounted(async () => {
  cats.value = await blogApi.categories().catch(() => [])
  await load('recommend')
  latest.value = (await blogApi.articles({ pageNo: 1, pageSize: 6 }).catch(() => ({ records: [] }))).records || []
})
</script>

<template>
  <div>
    <div class="page-wrap">
      <div class="toolbar">
        <div class="pills">
          <TagPill :active="current === 'recommend'" @click="selectCat('recommend')">推荐</TagPill>
          <TagPill
            v-for="c in visibleCats"
            :key="c.id"
            :active="current === c.id"
            @click="selectCat(c.id)"
          >{{ c.name }}</TagPill>
        </div>
        <div class="ops">
          <div class="search">
            <input v-model="keyword" placeholder="搜索专栏" @keyup.enter="search" />
          </div>
          <button class="btn-primary pub" type="button" @click="router.push('/blog/compose')">
            <EditOutlined /> 发布专栏
          </button>
        </div>
      </div>

      <div class="layout">
        <div>
          <a-spin :spinning="loading">
            <div class="arts">
              <ArticleCard
                v-for="item in list"
                :key="item.id"
                :cover="fileUrl(item.coverUrl)"
                :fallback="(item.categoryName || '专栏').slice(0, 2)"
                :title="item.title"
                :summary="item.summary"
                :author="item.authorName"
                :date="item.publishTime?.slice(0, 10)"
                :tag="item.categoryName"
                :views="countText(item.viewCount)"
                :likes="countText(item.likeCount)"
                @click="router.push(`/blog/${item.id}`)"
              />
              <div v-if="!loading && !list.length" class="empty">暂无专栏文章</div>
            </div>
          </a-spin>
        </div>
        <aside>
          <div class="ms-card pane">
            <b>热门专题</b>
            <div v-for="c in visibleCats.slice(0, 6)" :key="c.id" class="row" @click="selectCat(c.id)">
              <span>{{ c.name }}</span><em>专题</em>
            </div>
            <div v-if="!visibleCats.length" class="empty">暂无分类</div>
          </div>
          <div class="ms-card pane">
            <b>作者榜</b>
            <div v-for="(item, idx) in list.slice(0, 4)" :key="item.id" class="author">
              <i>{{ idx + 1 }}</i>
              <a-avatar :size="32">{{ (item.authorName || '作').slice(0, 1) }}</a-avatar>
              <div><b>{{ item.authorName || '匿名作者' }}</b><p>{{ item.categoryName }}</p></div>
              <button class="btn-primary btn-sm" type="button">+ 关注</button>
            </div>
            <div v-if="!list.length" class="empty">暂无作者</div>
          </div>
          <div class="ms-card pane">
            <b>专栏标签</b>
            <div class="cloud">
              <span v-for="c in visibleCats" :key="'t' + c.id" @click="selectCat(c.id)">{{ c.name }}</span>
            </div>
          </div>
          <div class="ms-card notice">
            <b>投稿须知</b>
            <p>专栏需人工审核，通过后才会在网站和 App 展示。</p>
          </div>
          <div class="ms-card pane">
            <b>最新发布</b>
            <div v-for="item in latest.slice(0, 5)" :key="item.id" class="row" @click="router.push(`/blog/${item.id}`)">
              <span>{{ item.title }}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>

<style scoped>
.toolbar {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
  margin: 16px 0;
}
.pills { display: flex; flex-wrap: wrap; gap: 10px; }
.pills :deep(.tag-pill) { height: 40px; }
.ops { display: flex; gap: 10px; flex-shrink: 0; }
.search {
  width: 290px;
  height: 40px;
  border: 1px solid #E7EAF0;
  border-radius: 10px;
  background: #fff;
  display: flex;
  align-items: center;
  padding: 0 12px;
}
.search input { border: 0; outline: 0; width: 100%; }
.pub { width: 130px; height: 40px; }
.layout { display: grid; grid-template-columns: minmax(0, 1fr) 360px; gap: 16px; align-items: start; }
.arts { display: flex; flex-direction: column; gap: 12px; min-height: 120px; }
.pane { padding: 16px 20px; }
.pane > b { display: block; margin-bottom: 12px; font-size: 16px; }
.row, .author {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 0;
  border-bottom: 1px solid var(--line);
  cursor: pointer;
}
.row span { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.row em { font-style: normal; color: var(--text-muted); font-size: 12px; }
.author i { width: 16px; font-style: normal; color: var(--orange); font-weight: 700; }
.author p { margin: 0; font-size: 12px; color: var(--text-muted); }
.author button { margin-left: auto; height: 28px; }
.cloud { display: flex; flex-wrap: wrap; gap: 8px; }
.cloud span {
  background: #F3F4F6;
  padding: 4px 10px;
  border-radius: 999px;
  cursor: pointer;
  font-size: 12px;
}
.notice { padding: 16px 20px; height: 90px; background: var(--bg-yellow-light); border: 0; }
.notice p { margin: 6px 0 0; font-size: 13px; color: var(--text-secondary); }
@media (max-width: 1100px) {
  .layout, .toolbar { display: block; }
  .ops { margin-top: 12px; }
  .search { width: 100%; }
}
</style>
