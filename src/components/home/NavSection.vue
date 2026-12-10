<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { DeleteOutlined, EditOutlined, LinkOutlined, PlusOutlined } from '@ant-design/icons-vue'
import { Modal, message } from 'ant-design-vue'
import { navApi, uploadFile } from '@/api'
import { useUserStore } from '@/stores/user'
import { fileUrl } from '@/utils/format'
import type { NavGroup, NavSite, NavUserSite } from '@/types/models'

const MY_TAB = '__my__'

const store = useUserStore()
const groups = ref<NavGroup[]>([])
const mySites = ref<NavUserSite[]>([])
const activeId = ref('')
const failedIcons = ref<Record<string, boolean>>({})
const loaded = ref(false)
const myLoaded = ref(false)

const modalOpen = ref(false)
const saving = ref(false)
const editingId = ref('')
const form = reactive({ name: '', url: '', icon: '', description: '' })
const iconInputRef = ref<HTMLInputElement | null>(null)
const iconUploading = ref(false)

const activeGroup = computed(() => groups.value.find((g) => g.id === activeId.value) || groups.value[0])
const isMyTab = computed(() => activeId.value === MY_TAB)

const tabs = computed(() => {
  const list = groups.value.map((g) => ({ id: g.id, name: g.name }))
  if (store.loggedIn) list.push({ id: MY_TAB, name: '我的导航' })
  return list
})

function openSite(site: { url: string }) {
  window.open(site.url, '_blank', 'noopener,noreferrer')
}

function onIconError(id?: string) {
  if (!id) return
  failedIcons.value = { ...failedIcons.value, [id]: true }
}

async function loadGroups() {
  try {
    groups.value = (await navApi.groups()) || []
  } catch {
    groups.value = []
  } finally {
    loaded.value = true
  }
  if (!activeId.value || activeId.value === MY_TAB) {
    activeId.value = groups.value.length ? groups.value[0].id : store.loggedIn ? MY_TAB : ''
  }
}

async function loadMy() {
  if (!store.loggedIn) {
    mySites.value = []
    myLoaded.value = false
    return
  }
  try {
    mySites.value = (await navApi.my()) || []
  } catch {
    mySites.value = []
  } finally {
    myLoaded.value = true
  }
}

function openCreate() {
  if (!store.loggedIn) {
    message.info('登录后可以添加自己的导航')
    return
  }
  editingId.value = ''
  Object.assign(form, { name: '', url: '', icon: '', description: '' })
  modalOpen.value = true
}

function openEdit(site: NavUserSite) {
  editingId.value = site.id || ''
  Object.assign(form, {
    name: site.name,
    url: site.url,
    icon: site.icon || '',
    description: site.description || '',
  })
  modalOpen.value = true
}

function pickIcon() {
  if (iconUploading.value) return
  iconInputRef.value?.click()
}

async function onIconInput(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  if (!file.type.startsWith('image/')) return message.warning('请选择图片文件')
  if (file.size > 5 * 1024 * 1024) return message.warning('图片不能超过 5MB')
  iconUploading.value = true
  try {
    form.icon = await uploadFile(file, 'mianshi/nav')
    message.success('图标上传成功')
  } catch (err) {
    message.error((err as Error).message || '图标上传失败')
  } finally {
    iconUploading.value = false
  }
}

function clearIcon() {
  form.icon = ''
}

async function submit() {
  if (!form.name.trim()) return message.warning('请填写导航名称')
  if (!form.url.trim()) return message.warning('请填写导航地址')
  saving.value = true
  try {
    await navApi.saveMy({
      id: editingId.value || undefined,
      name: form.name.trim(),
      url: form.url.trim(),
      icon: form.icon.trim(),
      description: form.description.trim(),
    })
    message.success(editingId.value ? '已保存' : '已添加到我的导航')
    modalOpen.value = false
    await loadMy()
    activeId.value = MY_TAB
  } catch (e) {
    message.error((e as Error).message || '保存失败')
  } finally {
    saving.value = false
  }
}

function removeSite(site: NavUserSite) {
  Modal.confirm({
    title: '删除导航',
    content: `确定删除「${site.name}」吗？`,
    okText: '删除',
    okType: 'danger',
    cancelText: '取消',
    onOk: async () => {
      try {
        await navApi.removeMy(site.id || '')
        message.success('已删除')
        await loadMy()
      } catch (e) {
        message.error((e as Error).message || '删除失败')
      }
    },
  })
}

watch(
  () => store.loggedIn,
  (loggedIn) => {
    if (loggedIn) void loadMy()
    else {
      mySites.value = []
      myLoaded.value = false
      if (activeId.value === MY_TAB) activeId.value = groups.value[0]?.id || ''
    }
  },
)

onMounted(async () => {
  await loadGroups()
  await loadMy()
})
</script>

<template>
  <section class="nav-sec">
    <div class="sec-hd">
      <div class="title">
        <LinkOutlined />
        <h2>导航网站</h2>
        <div class="tabs">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            type="button"
            :class="{ on: activeId === tab.id }"
            @click="activeId = tab.id"
          >
            {{ tab.name }}
          </button>
        </div>
      </div>
      <div class="hd-right">
        <span class="hint">精选常用开发站点</span>
        <button v-if="store.loggedIn" type="button" class="add-btn" @click="openCreate">
          <PlusOutlined />
          添加导航
        </button>
      </div>
    </div>

    <template v-if="isMyTab">
      <div v-if="mySites.length" class="site-grid">
        <div v-for="site in mySites" :key="site.id" class="site my-site" @click="openSite(site)">
          <span class="ico">
            <img
              v-if="site.icon && !failedIcons[site.id || '']"
              :src="fileUrl(site.icon)"
              :alt="site.name"
              loading="lazy"
              @error="onIconError(site.id)"
            />
            <em v-else>{{ site.name.slice(0, 1) }}</em>
          </span>
          <span class="txt">
            <b>{{ site.name }}</b>
            <em>{{ site.description || site.url }}</em>
          </span>
          <span class="ops">
            <button type="button" title="编辑" @click.stop="openEdit(site)"><EditOutlined /></button>
            <button type="button" title="删除" @click.stop="removeSite(site)"><DeleteOutlined /></button>
          </span>
        </div>
      </div>
      <div v-else class="empty">
        {{ myLoaded ? '还没有自己的导航，点右上角「添加导航」创建，仅你自己可见' : '我的导航加载中...' }}
      </div>
    </template>

    <template v-else>
      <div v-if="groups.length" class="site-grid">
        <a
          v-for="site in activeGroup?.sites || []"
          :key="site.id"
          class="site"
          :href="site.url"
          target="_blank"
          rel="noopener noreferrer"
          @click.prevent="openSite(site)"
        >
          <span class="ico">
            <img
              v-if="site.icon && !failedIcons[site.id]"
              :src="fileUrl(site.icon)"
              :alt="site.name"
              loading="lazy"
              @error="onIconError(site.id)"
            />
            <em v-else>{{ site.name.slice(0, 1) }}</em>
          </span>
          <span class="txt">
            <b>{{ site.name }}</b>
            <em>{{ site.description || site.url }}</em>
          </span>
        </a>
      </div>
      <div v-else class="empty">{{ loaded ? '暂无导航站点，请在后台「内容商业化 → 导航站点」中添加' : '导航站点加载中...' }}</div>
    </template>

    <a-modal
      v-model:open="modalOpen"
      :title="editingId ? '编辑导航' : '添加导航'"
      :confirm-loading="saving"
      ok-text="保存"
      cancel-text="取消"
      :width="460"
      @ok="submit"
    >
      <div class="nav-form">
        <label>名称 <i>*</i></label>
        <a-input v-model:value="form.name" :maxlength="64" placeholder="如：我的博客" />
        <label>地址 <i>*</i></label>
        <a-input v-model:value="form.url" :maxlength="512" placeholder="如：https://example.com，不填协议会自动补 https" />
        <label>图标</label>
        <div class="icon-upload">
          <div class="icon-box" :class="{ empty: !form.icon }" @click="pickIcon">
            <img v-if="form.icon" :src="fileUrl(form.icon)" alt="图标" />
            <PlusOutlined v-else />
            <span v-if="iconUploading" class="icon-mask">上传中</span>
          </div>
          <div class="icon-side">
            <a-button size="small" :loading="iconUploading" @click="pickIcon">
              {{ form.icon ? '更换图标' : '上传图标' }}
            </a-button>
            <a-button v-if="form.icon" size="small" type="text" @click="clearIcon">移除</a-button>
            <p class="icon-tip">建议 1:1 图片，PNG / JPG，5MB 以内，可留空</p>
          </div>
          <input ref="iconInputRef" type="file" accept="image/*" class="hidden-input" @change="onIconInput" />
        </div>
        <label>描述</label>
        <a-input v-model:value="form.description" :maxlength="120" placeholder="一句话介绍，可留空" />
        <p class="form-tip">仅自己可见，其他用户看不到你添加的导航。</p>
      </div>
    </a-modal>
  </section>
</template>

<style scoped>
.nav-sec {
  background: #fff;
  border: 1px solid #e6ebf2;
  border-radius: 8px;
  padding: 18px 20px 20px;
}
.sec-hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}
.title {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  flex-wrap: wrap;
}
.title :deep(svg) {
  color: #1e80ff;
  font-size: 17px;
}
.title h2 {
  margin: 0 6px 0 0;
  font-size: 16px;
  font-weight: 700;
  color: #14213d;
}
.tabs {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.tabs button {
  height: 26px;
  padding: 0 10px;
  border: 1px solid #e8edf5;
  border-radius: 4px;
  background: #fafcff;
  color: #5a6b82;
  font-size: 12px;
  cursor: pointer;
}
.tabs button.on {
  border-color: #1e80ff;
  color: #1e80ff;
  background: #eef5ff;
}
.hd-right {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}
.hint {
  color: #9aa7b8;
  font-size: 12px;
}
.add-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 28px;
  padding: 0 12px;
  border: 1px solid #1e80ff;
  border-radius: 4px;
  background: #1e80ff;
  color: #fff;
  font-size: 12px;
  cursor: pointer;
}
.add-btn:hover {
  background: #3b8bff;
  border-color: #3b8bff;
}
.site-grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 10px;
}
.empty {
  padding: 28px 0;
  text-align: center;
  color: #9aa7b8;
  font-size: 13px;
  background: #fafcff;
  border: 1px dashed #e6ebf2;
  border-radius: 6px;
}
.site {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  border: 1px solid #eef2f7;
  border-radius: 6px;
  background: #fafcff;
  text-decoration: none;
  min-width: 0;
  cursor: pointer;
  transition: border-color 0.18s ease, background 0.18s ease;
}
.site:hover {
  border-color: #cfe2ff;
  background: #f4f9ff;
}
.ico {
  width: 34px;
  height: 34px;
  border-radius: 6px;
  background: #fff;
  border: 1px solid #eef2f7;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  overflow: hidden;
}
.ico img {
  width: 22px;
  height: 22px;
  object-fit: contain;
}
.ico em {
  font-style: normal;
  font-size: 14px;
  font-weight: 700;
  color: #1e80ff;
}
.txt {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 2px;
}
.txt b {
  font-size: 13px;
  color: #1f2d3d;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.txt em {
  font-style: normal;
  font-size: 11px;
  color: #9aa7b8;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.my-site {
  padding-right: 62px;
}
.ops {
  position: absolute;
  top: 6px;
  right: 6px;
  display: none;
  gap: 4px;
}
.my-site:hover .ops {
  display: flex;
}
.ops button {
  width: 22px;
  height: 22px;
  border: 1px solid #e3ebf6;
  border-radius: 4px;
  background: #fff;
  color: #5a6b82;
  font-size: 11px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.ops button:hover {
  color: #1e80ff;
  border-color: #a9cfff;
}
.nav-form {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.nav-form label {
  margin-top: 6px;
  font-size: 13px;
  color: #1f2d3d;
}
.nav-form label i {
  color: #f5222d;
  font-style: normal;
}
.form-tip {
  margin: 8px 0 0;
  font-size: 12px;
  color: #9aa7b8;
}
.hidden-input {
  display: none;
}
.icon-upload {
  display: flex;
  align-items: center;
  gap: 12px;
}
.icon-box {
  position: relative;
  width: 56px;
  height: 56px;
  border: 1px solid #e3ebf6;
  border-radius: 6px;
  background: #fafcff;
  display: grid;
  place-items: center;
  cursor: pointer;
  overflow: hidden;
  color: #9aa7b8;
  font-size: 18px;
  flex-shrink: 0;
}
.icon-box:hover {
  border-color: #a9cfff;
  color: #1e80ff;
}
.icon-box img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.icon-mask {
  position: absolute;
  inset: 0;
  background: rgba(255, 255, 255, 0.82);
  color: #1e80ff;
  font-size: 11px;
  display: grid;
  place-items: center;
}
.icon-side {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.icon-tip {
  width: 100%;
  margin: 0;
  font-size: 12px;
  color: #9aa7b8;
}
@media (max-width: 1200px) {
  .site-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}
@media (max-width: 720px) {
  .site-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .hint { display: none; }
}
</style>
