import { get, post, put, unwrapMessage, http } from './http'
import { consumeAiSse, type AiStreamSnapshot } from '@/utils/sse'
import type {
  BlogArticle,
  BlogCategory,
  BlogComment,
  Category,
  CategoryGroup,
  CheckinResult,
  ForumCategory,
  ForumPost,
  ForumReply,
  InterviewOptions,
  AiSession,
  LoginResult,
  MallAddress,
  MallMe,
  MallOrder,
  MallCategory,
  MallProduct,
  MemberMe,
  MemberPlan,
  PanLink,
  PanLinkInput,
  PanLinkUnlock,
  PcMemberOrder,
  FavoriteQuestion,
  PageResult,
  PointsMe,
  QuestionItem,
  ResumeInfo,
  NavGroup,
  NavUserSite,
  TodayStudy,
  UserInfo,
  VideoItem,
  VideoComment,
  VideoCommentVoteResult,
  VideoVoteResult,
  VideoToggleResult,
  SpaceMemberPlan,
  SpaceMemberOrder,
  SpaceMemberPublic,
  SpaceMemberSetting,
  SiteThemeConfig,
  EarningMe,
  WalletMe,
} from '@/types/models'
import type { BookItem } from '@/types/home'

export const authApi = {
  passwordLogin: (account: string, password: string) =>
    post<LoginResult>('/user/auth/passwordLogin', { account, password, clientSource: 'pc' }),
  sendEmailCode: (email: string, scene = 'login') =>
    unwrapMessage('/user/auth/sendEmailCode', { email, scene }),
  emailLogin: (email: string, code: string) =>
    post<LoginResult>('/user/auth/emailLogin', { email, code, clientSource: 'pc' }),
  register: (username: string, password: string, confirmPassword: string) =>
    unwrapMessage('/user/auth/register', { username, password, confirmPassword, clientSource: 'pc' }),
  sendResetCode: (account: string) => unwrapMessage('/user/auth/sendResetPasswordCode', { account }),
  resetPassword: (payload: { account: string; code: string; newPassword: string; confirmPassword: string }) =>
    unwrapMessage('/user/auth/resetPassword', payload),
  info: () => get<UserInfo>('/user/auth/info'),
}

export const profileApi = {
  get: () => get<UserInfo>('/user/profile'),
  update: (payload: Partial<UserInfo>) => put<UserInfo>('/user/profile', payload),
  changePassword: (payload: { oldPassword?: string; newPassword: string; confirmPassword: string }) =>
    unwrapMessage('/user/account/changePassword', payload),
}

export const studyApi = {
  today: (userId?: string | number) => get<TodayStudy>('/api/study/today', userId ? { userId } : {}),
}

export const questionApi = {
  categoryGroups: () => get<CategoryGroup[]>('/api/category-groups'),
  categories: () => get<Category[]>('/api/categories'),
  hot: (limit = 8) => get<QuestionItem[]>('/api/questions/hot', { limit }),
  search: (q: string) => get<QuestionItem[]>('/api/questions/search', { q }),
  list: (params: { categoryId?: string; difficulty?: string; pageNo?: number; pageSize?: number } | string) => {
    if (typeof params === 'string') {
      return get<PageResult<QuestionItem> | QuestionItem[]>('/api/questions', { categoryId: params })
    }
    return get<PageResult<QuestionItem> | QuestionItem[]>('/api/questions', params)
  },
  detail: (id: string) => get<QuestionItem>(`/api/questions/${id}`),
}

export const blogApi = {
  categories: () => get<BlogCategory[]>('/api/blog/categories'),
  articles: (params: { categoryId?: string; q?: string; pageNo?: number; pageSize?: number }) =>
    get<PageResult<BlogArticle>>('/api/blog/articles', params),
  detail: (id: string) => get<BlogArticle>(`/api/blog/articles/${id}`),
  like: (id: string) => post<{ on: boolean; count: number }>(`/api/blog/articles/${id}/like`),
  favorite: (id: string) => post<{ on: boolean; count: number }>(`/api/blog/articles/${id}/favorite`),
  favorites: () => get<BlogArticle[]>('/api/blog/favorites'),
  comments: (id: string) => get<BlogComment[]>(`/api/blog/articles/${id}/comments`),
  postComment: (id: string, content: string, parentId = '') =>
    post<BlogComment>(`/api/blog/articles/${id}/comments`, { content, parentId }),
  submit: (payload: Omit<Partial<BlogArticle>, 'panLinks'> & { categoryId: string; title: string; content: string; panLinks?: PanLinkInput[] }) =>
    post<BlogArticle>('/api/blog/articles', payload),
  mine: (pageNo = 1, pageSize = 10) => get<PageResult<BlogArticle>>('/api/blog/mine', { pageNo, pageSize }),
  mineDetail: (id: string) => get<BlogArticle>(`/api/blog/mine/${id}`),
  deleteOwn: (id: string) => post<string>(`/api/blog/articles/${id}/delete`),
  unlock: (id: string) => post<BlogArticle>(`/api/blog/articles/${id}/unlock`),
}

export const forumApi = {
  categories: () => get<ForumCategory[]>('/api/forum/categories'),
  posts: (params: { categoryId?: string; pageNo?: number; pageSize?: number; sort?: string; keyword?: string }) =>
    get<PageResult<ForumPost>>('/api/forum/posts', params),
  detail: (id: string) => get<ForumPost>(`/api/forum/posts/${id}`),
  create: (payload: { categoryId: string; title: string; content: string; images?: string[]; panLinks?: PanLinkInput[] }) =>
    post<ForumPost>('/api/forum/posts', payload),
  reply: (payload: { postId: string; parentId?: string; content: string }) =>
    post<ForumReply>('/api/forum/replies', payload),
  deleteReply: (id: string) => post<string>(`/api/forum/replies/${id}/delete`),
  like: (targetType: string, targetId: string) =>
    post<{ on: boolean; count: number }>('/api/forum/like', undefined, { params: { targetType, targetId } }),
  favorite: (id: string) => post<{ on: boolean; count: number }>(`/api/forum/posts/${id}/favorite`),
  favorites: () => get<ForumPost[]>('/api/forum/favorites'),
}

export const contentReportApi = {
  submit: (payload: {
    targetType: string
    targetId: string
    targetTitle?: string
    reportType: string
    content?: string
  }) => post<string>('/api/content-reports', payload),
}

export const videoApi = {
  list: (params: { spaceId?: string; pageNo?: number; pageSize?: number; sort?: string } = {}) =>
    get<PageResult<VideoItem>>('/api/videos', params),
  detail: (id: string) => get<VideoItem>(`/api/videos/${id}`),
  submit: (payload: {
    title: string
    tags?: string[]
    summary?: string
    coverUrl?: string
    videoUrl: string
    objectKey?: string
    storageType?: string
    durationSec?: number
    accessType?: string
    showLikeDislike?: number
  }) => post<VideoItem>('/api/videos/submit', payload),
  vote: (id: string, vote: number) => post<VideoVoteResult>(`/api/videos/${id}/vote`, { vote }),
  favorite: (id: string) => post<VideoToggleResult>(`/api/videos/${id}/favorite`),
  follow: (id: string) => post<VideoToggleResult>(`/api/videos/${id}/follow`),
  comments: (id: string) => get<VideoComment[]>(`/api/videos/${id}/comments`),
  postComment: (id: string, content: string, parentId = '') =>
    post<VideoComment>(`/api/videos/${id}/comments`, { content, parentId }),
  voteComment: (commentId: string, vote: number) =>
    post<VideoCommentVoteResult>('/api/videos/comments/vote', { commentId, vote }),
  deleteComment: (id: string) => post<string>(`/api/videos/comments/${id}/delete`),
}

export const siteApi = {
  theme: () => get<SiteThemeConfig>('/api/site/theme'),
}

export const spaceApi = {  memberPlans: () => get<SpaceMemberSetting>('/api/space/member/plans'),
  saveMemberPlan: (payload: Partial<SpaceMemberPlan> & { name: string; durationDays: number; priceFen: number }) =>
    post<SpaceMemberSetting>('/api/space/member/plans', payload),
  deleteMemberPlan: (id: string) => post<SpaceMemberSetting>(`/api/space/member/plans/${id}/delete`),
  setMemberEnabled: (enabled: number) => post<SpaceMemberSetting>('/api/space/member/enable', { enabled }),
  ownerMember: (ownerUserId: string) =>
    get<SpaceMemberPublic>(`/api/space/member/public/${ownerUserId}`),
  createOrder: (ownerUserId: string, planId: string, channel = 'alipay') =>
    post<SpaceMemberOrder>('/api/space/member/order', { ownerUserId, planId, channel }),
  getOrder: (orderId: string) => get<SpaceMemberOrder>(`/api/space/member/order/${orderId}`),
  syncOrder: (orderId: string) => post<SpaceMemberOrder>(`/api/space/member/order/${orderId}/sync`),
}

export const navApi = {
  groups: () => get<NavGroup[]>('/api/nav/groups'),
  my: () => get<NavUserSite[]>('/api/nav/my'),
  saveMy: (payload: NavUserSite) => post<NavUserSite>('/api/nav/my/save', payload),
  removeMy: (id: string) => post<string>(`/api/nav/my/${id}/delete`),
}

export const walletApi = {
  me: () => get<WalletMe>('/api/wallet/me'),
  withdraw: (payload: { amountFen: number; accountName: string; accountNo: string }) =>
    post<{ id: string; amountFen: number }>('/api/wallet/withdraw', payload),
  earnings: (pageNo = 1, pageSize = 20) => get<EarningMe>('/api/earnings/me', { pageNo, pageSize }),
}

export const panLinkApi = {
  list: (contentType: string, contentId: string) => get<PanLink[]>(`/api/pan-links/${contentType}/${contentId}`),
  unlock: (resourceId: string) => post<PanLinkUnlock>(`/api/pan-links/${resourceId}/unlock`),
}

export const mallApi = {
  categories: () => get<MallCategory[]>('/api/mall/categories'),
  products: (categoryId?: string) => get<MallProduct[]>('/api/mall/products', categoryId ? { categoryId } : {}),
  product: (id: string) => get<MallProduct>(`/api/mall/products/${id}`),
  me: () => get<MallMe>('/api/mall/me'),
  addresses: () => get<MallAddress[]>('/api/mall/addresses'),
  saveAddress: (payload: MallAddress) => post<MallAddress>('/api/mall/addresses', payload),
  deleteAddress: (id: string) => post<string>(`/api/mall/addresses/${id}/delete`),
  createOrder: (payload: { productId: string; quantity: number; addressId?: string; remark?: string; payType?: string }) =>
    post<MallOrder>('/api/mall/orders', payload),
  orders: (pageNo = 1, pageSize = 20) => get<PageResult<MallOrder>>('/api/mall/orders', { pageNo, pageSize }),
  order: (id: string) => get<MallOrder>(`/api/mall/orders/${id}`),
  cancel: (id: string) => post<MallOrder>(`/api/mall/orders/${id}/cancel`),
  confirm: (id: string) => post<MallOrder>(`/api/mall/orders/${id}/confirm`),
}

export const bookApi = {
  categories: () => get<Array<{ id: string; name?: string; icon?: string; bookCount?: number }>>('/api/book/categories'),
  home: () => get<{ recommend?: BookItem[]; featured?: BookItem[]; weekly?: BookItem[]; categories?: Array<{ id: string; name?: string }> }>('/api/book/home'),
  list: (params?: { categoryId?: string; tab?: string; q?: string; filter?: string; pageNo?: number; pageSize?: number }) =>
    get<PageResult<BookItem>>('/api/book/list', params),
  detail: (id: string) => get<BookItem>(`/api/book/${id}`),
  saveProgress: (id: string, pageIndex: number, pageCount: number) =>
    post<BookItem>(`/api/book/${id}/progress`, { pageIndex, pageCount }),
}

export const pointsApi = {
  me: () => get<PointsMe>('/api/points/me'),
  checkin: () => post<CheckinResult>('/api/points/checkin'),
}

export const memberApi = {
  /** 当前会员状态与额度（与 App MemberRepository.me 一致） */
  me: () => get<MemberMe>('/api/member/me'),
  /** 上架套餐列表（与 App MemberRepository.plans 一致：GET /api/member/plans） */
  plans: () => get<MemberPlan[]>('/api/member/plans'),
  createOrder: (planId: string, channel: 'alipay' | 'apple_pay') =>
    post<PcMemberOrder>('/api/member/pc/order', { planId, channel }),
  getOrder: (orderId: string) => get<PcMemberOrder>(`/api/member/pc/order/${orderId}`),
  syncOrder: (orderId: string) => post<PcMemberOrder>(`/api/member/pc/order/${orderId}/sync`),
  confirmOrder: (orderId: string, paymentProof?: string) =>
    post<MemberMe>('/api/member/pc/order/confirm', { orderId, paymentProof }),
}

export const favoriteApi = {
  questions: (userId: string | number) =>
    get<FavoriteQuestion[]>('/api/favorites', { userId }),
  toggleQuestion: (userId: string | number, questionId: string, questionTitle: string) =>
    post<{ favorited?: boolean }>('/api/favorites/toggle', { userId, questionId, questionTitle }),
}

export const interviewApi = {
  options: () => get<InterviewOptions>('/api/interview/options'),
  sessions: (userId: string | number, scene = 'interview') =>
    get<AiSession[]>('/api/ai/sessions', { userId, scene }),
}

function guessResumeMime(name: string) {
  const lower = name.toLowerCase()
  if (lower.endsWith('.pdf')) return 'application/pdf'
  if (lower.endsWith('.docx')) return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  if (lower.endsWith('.doc')) return 'application/msword'
  if (lower.endsWith('.md')) return 'text/markdown'
  if (lower.endsWith('.txt')) return 'text/plain'
  return 'application/octet-stream'
}

/** 与 App ResumeRepository.extractTextFull 对齐：txt/md 读正文，PDF/Word 先给占位说明 */
async function readResumeTextLikeApp(file: File) {
  const name = file.name || 'resume'
  const lower = name.toLowerCase()
  if (lower.endsWith('.txt') || lower.endsWith('.md')) {
    const text = (await file.text()).replace(/\r\n/g, '\n').trim()
    return text.length > 12000 ? `${text.slice(0, 12000)}…` : text
  }
  return `已上传简历「${name}」，服务端将解析 PDF/Word 内容并用于个性化面试。`
}

function resumePreview(text: string) {
  const normalized = (text || '').trim()
  return normalized.length <= 2000 ? normalized : `${normalized.slice(0, 2000)}…`
}

export const resumeApi = {
  current: (userId: string | number) => get<ResumeInfo | null>('/api/resume/current', { userId }),
  save: (body: {
    userId: string | number
    fileName?: string
    fileSize?: number
    mimeType?: string
    textPreview?: string
    textContent?: string
  }) => post<ResumeInfo>('/api/resume/current', body),
  clear: (userId: string | number) =>
    post<string>('/api/resume/clear', {
      userId,
      fileName: '',
      fileSize: 0,
      mimeType: '',
      textPreview: '',
      textContent: '',
    }),
  /** 与 App 相同：POST /api/resume/upload，字段 userId + file */
  async upload(userId: string | number, file: File) {
    if (!userId) throw new Error('请先登录后再上传简历')
    const mime = file.type || guessResumeMime(file.name)
    const named = new File([file], file.name || `resume_${Date.now()}.pdf`, { type: mime })
    const form = new FormData()
    form.append('userId', String(userId))
    form.append('file', named, named.name)

    const token = (await import('@/utils/auth')).getToken()
    const base = import.meta.env.DEV ? '' : import.meta.env.VITE_APP_API_BASE_URL
    // 与 App HttpClient.postMultipart 一致：不要手写 Content-Type，由浏览器带 boundary
    const resp = await fetch(`${base}/api/resume/upload`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        Authorization: token ? `Bearer ${token}` : '',
        'X-Login-Device': 'PC Web',
      },
      body: form,
    })
    const data = (await resp.json().catch(() => ({}))) as {
      success?: boolean
      message?: string
      result?: ResumeInfo
      data?: ResumeInfo
    }
    if (resp.ok && data.success !== false) {
      const vo = data.result ?? data.data
      if (vo) return vo
    }

    // App 上传失败会静默保留本地；PC 无本地库，改走 App 同款保存接口 /api/resume/current
    const text = await readResumeTextLikeApp(named)
    return resumeApi.save({
      userId,
      fileName: named.name,
      fileSize: named.size,
      mimeType: mime,
      textPreview: resumePreview(text),
      textContent: text,
    })
  },
}

export async function uploadFile(file: File, biz = 'blog') {
  const form = new FormData()
  form.append('file', file)
  form.append('biz', biz)
  const resp = await http.post<{ result?: { url?: string; path?: string } }>('/user/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 30000,
  })
  const result = resp.data.result
  return result?.url || result?.path || ''
}

async function openAiStream(path: string, body: Record<string, unknown>, signal?: AbortSignal) {
  const token = (await import('@/utils/auth')).getToken()
  const base = import.meta.env.DEV ? '' : import.meta.env.VITE_APP_API_BASE_URL
  return fetch(`${base}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
      Authorization: token ? `Bearer ${token}` : '',
      'X-Login-Device': 'PC Web',
      'Cache-Control': 'no-cache',
    },
    body: JSON.stringify(body),
    signal,
  })
}

export async function streamInterview(
  body: Record<string, unknown>,
  onChunk: (snap: AiStreamSnapshot) => void,
  signal?: AbortSignal,
) {
  const resp = await openAiStream('/api/ai/interview', body, signal)
  const snap = await consumeAiSse(resp, (next) => {
    if (next.sessionId) (body as { sessionId?: string }).sessionId = next.sessionId
    onChunk(next)
  })
  if (snap.sessionId) (body as { sessionId?: string }).sessionId = snap.sessionId
  if (snap.phase === 'error' && !snap.markdown) throw new Error('面试服务暂不可用')
  return snap
}

export async function streamQuestionAi(
  body: Record<string, unknown>,
  onChunk: (text: string, snap?: AiStreamSnapshot) => void,
  signal?: AbortSignal,
) {
  const resp = await openAiStream('/api/ai/chat', body, signal)
  const snap = await consumeAiSse(resp, (next) => onChunk(next.markdown, next))
  onChunk(snap.markdown, snap)
  return snap.markdown
}
