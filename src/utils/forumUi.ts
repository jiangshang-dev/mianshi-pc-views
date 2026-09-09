import type { ForumReply, ForumReplyRow, ForumReplyThread } from '@/types/models'

export const FORUM_PREVIEW_CHILD = 2

export function forumIpLabel(ip?: string) {
  const text = (ip || '').trim()
  return text ? `IP ${text}` : ''
}

function hasReplyId(id: string, all: ForumReply[]) {
  return all.some((item) => String(item.id || '') === id)
}

export function isForumRoot(item: ForumReply, all: ForumReply[]) {
  const pid = String(item.parentId || '')
  return !pid || !hasReplyId(pid, all)
}

export function forumChildRows(parentId: string, all: ForumReply[], depth: number): ForumReplyRow[] {
  const out: ForumReplyRow[] = []
  for (const item of all) {
    if (String(item.parentId || '') !== parentId) continue
    out.push({ reply: item, depth })
    out.push(...forumChildRows(String(item.id || ''), all, depth + 1))
  }
  return out
}

export function forumThreads(all: ForumReply[], latest = false): ForumReplyThread[] {
  const roots = all.filter((item) => isForumRoot(item, all))
  const list = roots.map((root, i) => ({
    root,
    children: forumChildRows(String(root.id || ''), all, 1),
    floor: i + 1,
  }))
  return latest ? [...list].reverse() : list
}

export function forumNickInitial(name?: string) {
  const text = (name || '').trim()
  return text ? text.slice(0, 1) : '?'
}

export function forumAvatarColor(name?: string) {
  const text = (name || '').trim()
  if (!text) return '#60A5FA'
  const palette = ['#60A5FA', '#34D399', '#F59E0B', '#A78BFA', '#F87171']
  return palette[text.charCodeAt(0) % palette.length]
}
