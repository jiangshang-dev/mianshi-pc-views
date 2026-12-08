import { siteApi } from '@/api'
import type { SiteThemeConfig } from '@/types/models'

let cache: SiteThemeConfig | null = null
let pending: Promise<SiteThemeConfig | null> | null = null

/**
 * 站点主题配置在页面内共享一次请求，避免灰度层和播放器重复拉取。
 */
export function loadSiteTheme(force = false): Promise<SiteThemeConfig | null> {
  if (!force && cache) return Promise.resolve(cache)
  if (!force && pending) return pending
  pending = siteApi
    .theme()
    .then((config) => {
      cache = config || null
      return cache
    })
    .catch(() => null)
    .finally(() => {
      pending = null
    })
  return pending
}
