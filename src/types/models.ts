export interface JeecgResult<T = unknown> {
  success?: boolean
  message?: string
  code?: number
  result?: T
  /** 部分接口（如题库收藏）兼容 data 字段 */
  data?: T
}

export interface PageResult<T> {
  records?: T[]
  total?: number
  current?: number
  size?: number
}

export interface UserInfo {
  id?: string | number
  username?: string
  nickname?: string
  avatar?: string
  phone?: string
  email?: string
  gender?: string
  birthday?: string
  province?: string
  city?: string
  district?: string
  sign?: string
  points?: number
  checkInDays?: number
  status?: number
  accountProtected?: boolean
}

export interface LoginResult {
  token?: string
  refreshToken?: string
  userInfo?: UserInfo
  isNewUser?: boolean
}

export interface TodayStudy {
  questionCount?: number
  minutes?: number
  mastered?: number
  toReview?: number
}

export interface Category {
  id: string
  name: string
  icon?: string
  order?: number
  group?: string
  articleCount?: number
  children?: { id: string; name: string; parentId: string; articleCount?: number }[]
}

export interface CategoryGroup {
  name?: string
  title?: string
  bgColor?: string
  textColor?: string
  orderNum?: number
  items?: Category[]
}

export interface QuestionItem {
  id: string
  title: string
  categoryId?: string
  categoryName?: string
  tags?: string[]
  difficulty?: string
  hot?: boolean
  answer?: string
  interviewAnswer?: string
  knowledgePoints?: string[]
  bilibiliUrls?: string[]
}

export interface BlogCategory {
  id: string
  name: string
  icon?: string
}

export interface BlogArticle {
  id: string
  categoryId?: string
  categoryName?: string
  title: string
  summary?: string
  coverUrl?: string
  content?: string
  authorName?: string
  authorUserId?: string
  status?: number
  rejectReason?: string
  vipOnly?: boolean
  vipLocked?: boolean
  liked?: boolean
  favored?: boolean
  recommend?: boolean
  viewCount?: number
  likeCount?: number
  commentCount?: number
  favoriteCount?: number
  readPoints?: number
  publishTime?: string
}

export interface BlogComment {
  id: string
  articleId?: string
  nickname?: string
  avatar?: string
  parentId?: string
  rootId?: string
  replyToNickname?: string
  content?: string
  status?: number
  hint?: string
  createTime?: string
  likeCount?: number
  dislikeCount?: number
  myVote?: number
  replyCount?: number
  mine?: boolean
  replies?: BlogComment[]
}

export interface ForumCategory {
  id: string
  name: string
  icon?: string
}

export interface ForumPost {
  id: string
  categoryId?: string
  categoryName?: string
  userId?: number
  nickname?: string
  avatar?: string
  member?: boolean
  title?: string
  summary?: string
  content?: string
  coverUrl?: string
  images?: string[]
  pinned?: boolean
  featured?: boolean
  rejected?: boolean
  pending?: boolean
  rejectHint?: string
  liked?: boolean
  favored?: boolean
  mine?: boolean
  viewCount?: number
  likeCount?: number
  replyCount?: number
  favoriteCount?: number
  createTime?: string
  ipAddress?: string
  replies?: ForumReply[]
}

export interface ForumReply {
  id: string
  postId?: string
  userId?: number
  nickname?: string
  avatar?: string
  parentId?: string
  replyToNickname?: string
  content?: string
  rejected?: boolean
  pending?: boolean
  author?: boolean
  featured?: boolean
  rejectHint?: string
  liked?: boolean
  mine?: boolean
  likeCount?: number
  createTime?: string
  ipAddress?: string
}

export interface ForumReplyRow {
  reply: ForumReply
  depth: number
}

export interface ForumReplyThread {
  root: ForumReply
  children: ForumReplyRow[]
  floor: number
}

export interface MallProduct {
  id: string
  name?: string
  subtitle?: string
  coverUrl?: string
  images?: string
  detail?: string
  goodsType?: string
  categoryId?: string
  categoryName?: string
  payType?: string
  pointsPrice?: number
  priceFen?: number
  originalPriceFen?: number
  freightFen?: number
  stock?: number
  soldCount?: number
  virtualHint?: string
  memberDays?: number
  vipPointsFree?: number
  vipActive?: boolean
  effectivePointsPrice?: number
  effectivePriceFen?: number
  status?: number
}

export interface MallCategory {
  id: string
  name?: string
  icon?: string
  sortNo?: number
  status?: number
}

export interface MallAddress {
  id?: string
  receiverName?: string
  receiverPhone?: string
  province?: string
  city?: string
  district?: string
  detail?: string
  isDefault?: number
}

export interface MallOrder {
  id: string
  orderNo?: string
  productId?: string
  productName?: string
  coverUrl?: string
  goodsType?: string
  payType?: string
  payChannel?: string
  quantity?: number
  pointsCost?: number
  amountFen?: number
  freightFen?: number
  payAmountFen?: number
  status?: string
  receiverName?: string
  receiverPhone?: string
  receiverRegion?: string
  receiverDetail?: string
  logisticsCompany?: string
  logisticsNo?: string
  paidTime?: string
  shipTime?: string
  receiveTime?: string
  cancelTime?: string
  buyerRemark?: string
  createTime?: string
  panUrl?: string
  panCode?: string
  iapOrderId?: string
}

export interface MallMe {
  points?: number
  userId?: number
  member?: boolean
}

export interface PointsMe {
  points?: number
  streak?: number
  todayChecked?: boolean
  cycleDay?: number
  todayReward?: number
  studyMinutes?: number
  studyPointsToday?: number
  studyBucketMinutes?: number
  studyPointsPerBucket?: number
  studyMaxBuckets?: number
  week?: { day?: number; points?: number; reached?: boolean }[]
  memberBonuses?: { code?: string; name?: string; bonusPoints?: number }[]
  recent?: {
    id?: string
    changeAmount?: number
    balanceAfter?: number
    bizType?: string
    remark?: string
    createTime?: string
  }[]
}

export interface CheckinResult {
  points?: number
  awarded?: number
  streak?: number
  cycleDay?: number
  already?: boolean
}

export interface MemberQuota {
  scene?: string
  periodKey?: string
  used?: number
  limit?: number
  remain?: number
  unlimited?: boolean
  member?: boolean
}

export interface MemberPlan {
  id: string
  code?: string
  name?: string
  subtitle?: string
  durationDays?: number
  priceFen?: number
  originalPriceFen?: number
  iapProductId?: string
  iapType?: string
}

export interface MemberMe {
  memberEnabled?: boolean
  member?: boolean
  lifetime?: boolean
  planCode?: string
  planName?: string
  expireTime?: number | string
  questionAi?: MemberQuota | null
  interviewAi?: MemberQuota | null
  plans?: MemberPlan[]
}

export interface PcMemberOrder {
  orderId: string
  orderNo?: string
  planId?: string
  planCode?: string
  planName?: string
  amountFen?: number
  channel?: 'alipay' | 'apple_pay' | string
  status?: string
  payUrl?: string
  qrCode?: string
}

export interface FavoriteQuestion {
  id: string
  questionId: string
  questionTitle?: string
  createTime?: string
}

export interface InterviewOptionItem {
  name?: string
  code?: string
  interviewerTitle?: string
  aliases?: string
  focusModules?: string
  isDefault?: number
}

export interface InterviewOptions {
  roles?: InterviewOptionItem[]
  levels?: InterviewOptionItem[]
  difficulties?: InterviewOptionItem[]
}

export interface AiSession {
  id: string
  questionId?: string
  questionTitle?: string
  scene?: string
  createTime?: string
  updateTime?: string
}

export interface ResumeInfo {
  id?: string
  fileName?: string
  fileUrl?: string
  fileSize?: number
  mimeType?: string
  textPreview?: string
  textContent?: string
  parseStatus?: string
}
