# SEO 与搜索引擎收录说明（码上 Offer PC）

当前站点是 **Vue SPA**。百度/谷歌/必应都能抓 JS 站点，但百度对 SPA 支持偏弱；先把基础 SEO 做扎实，再按需上预渲染/SSR。

## 已落地

| 项 | 位置 |
|---|---|
| 默认 title / description / keywords / OG | `index.html` |
| WebSite JSON-LD | `index.html` |
| 路由切换更新 title、description、canonical | `src/utils/seo.ts` + `src/router/index.ts` |
| robots.txt | `public/robots.txt` |
| sitemap.xml（核心栏目） | `public/sitemap.xml` |
| 登录/个人中心等 noindex | 路由 `meta.noindex` |

重新 `npm run build` 后，确保 `dist/robots.txt`、`dist/sitemap.xml` 与 `dist/assets/*pdf.worker*` 都部署到线上。

## Nginx 建议

```nginx
server {
  server_name www.mianshi-offer.cn;
  root /path/to/mianshi-pc-views/dist;
  index index.html;

  # .mjs 不能是 application/octet-stream，否则 pdf.js worker 加载失败
  location ~* \.mjs$ {
    types { }
    default_type application/javascript;
    try_files $uri =404;
  }

  # SPA：静态文件优先，否则回退 index.html
  location / {
    try_files $uri $uri/ /index.html;
  }

  # 生产环境 PDF 跨域代理（与本地 Vite /__pdf_proxy 对齐）
  location /__pdf_proxy {
    # 示例：用 lua/openresty 或后端转发；也可给 OSS 开 CORS 后删除此段
    proxy_pass http://127.0.0.1:8080;  # 若后端已实现代理则改这里
  }

  location = /robots.txt { try_files $uri =404; }
  location = /sitemap.xml { try_files $uri =404; }
}
```

## 提交收录

1. **Google**：[Search Console](https://search.google.com/search-console) → 添加资源 → 验证后提交 `https://www.mianshi-offer.cn/sitemap.xml`
2. **Bing**：[Webmaster Tools](https://www.bing.com/webmasters) → 导入 GSC 或验证站点 → 提交 sitemap
3. **百度**：[站长平台](https://ziyuan.baidu.com/) → 验证站点 → 普通收录提交 sitemap；可再开「自动推送」

验证码填到 `index.html` 对应 meta：

- `baidu-site-verification`
- `google-site-verification`
- `msvalidate.01`（Bing）

## 内容页更深收录（建议后续）

SPA 动态页（`/blog/:id`、`/bank/:id`）搜索引擎抓到的首屏 HTML 几乎是空壳。要更准收录可二选一：

1. **预渲染**关键页（`vite-plugin-prerender` / 爬虫生成静态 HTML）
2. **SSR**（Nuxt）——成本最高，收录最好

同时把公开专栏/题目 URL **定期写入 sitemap**（可由后端定时生成）。

## 站内质量

- 每个公开页有独立 title + description（已做）
- 内链：首页 → 题库/专栏/图书/下载
- 避免大量登录墙内容被当成主内容；`robots.txt` 已 Disallow 私密路径
- HTTPS、稳定 200、不把整站重定向到登录页
