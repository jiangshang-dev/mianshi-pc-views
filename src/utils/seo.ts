const SITE = 'https://www.mianshi-offer.cn'
const DEFAULT_DESC =
  '码上 Offer 是面向程序员的面试学习平台，提供海量面试题库、技术图书、精选专栏、AI 模拟面试与积分商城，助力拿下心仪 Offer。'

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  if (typeof document === 'undefined') return
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function upsertLink(rel: string, href: string) {
  if (typeof document === 'undefined') return
  let el = document.head.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', rel)
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

/** 路由切换时更新标题 / description / canonical / Open Graph，便于搜索引擎与分享抓取 */
export function applySeo(input: {
  title?: string
  description?: string
  path?: string
  noindex?: boolean
}) {
  const title = input.title?.trim()
    ? `${input.title.trim()} · 码上 Offer`
    : '码上 Offer · 专业的程序员面试学习平台'
  const description = (input.description || DEFAULT_DESC).trim()
  const path = input.path || '/'
  const url = `${SITE}${path.startsWith('/') ? path : `/${path}`}`

  document.title = title
  upsertMeta('name', 'description', description)
  upsertMeta('name', 'robots', input.noindex ? 'noindex,nofollow' : 'index,follow,max-image-preview:large')
  upsertMeta('property', 'og:title', title)
  upsertMeta('property', 'og:description', description)
  upsertMeta('property', 'og:url', url)
  upsertMeta('property', 'og:type', 'website')
  upsertMeta('property', 'og:site_name', '码上 Offer')
  upsertMeta('name', 'twitter:title', title)
  upsertMeta('name', 'twitter:description', description)
  upsertLink('canonical', url)
}

export const SEO_SITE = SITE
export const SEO_DEFAULT_DESC = DEFAULT_DESC
