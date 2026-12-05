# 码上 Offer · PC 网站

[![Vue](https://img.shields.io/badge/Vue-3.5-42b883.svg)](https://github.com/jiangshang-dev/mianshi-pc-views)
[![Vite](https://img.shields.io/badge/Vite-6-646cff.svg)](https://github.com/jiangshang-dev/mianshi-pc-views)
[![Ant Design Vue](https://img.shields.io/badge/Ant%20Design%20Vue-4.2-1677ff.svg)](https://github.com/jiangshang-dev/mianshi-pc-views)
[![Stars](https://img.shields.io/github/stars/jiangshang-dev/mianshi-pc-views?style=social)](https://github.com/jiangshang-dev/mianshi-pc-views)

码上 Offer 的 PC 网站。题库、专栏、图书、论坛、积分商城、会员和 AI 模拟面试都在浏览器里完成。它和鸿蒙 App 共用 [mianshi-boot](https://github.com/jiangshang-dev/mianshi-boot) 的 App 接口和 `co_app_user` 账号，同一个用户在手机和电脑上是同一份学习数据。

这不是运营后台。后台账号、菜单和内容审核在 [mianshi-views](https://github.com/jiangshang-dev/mianshi-views)。

## 使用约定

源码公开，供阅读和二次开发。请先 Star，再克隆。

1. 打开 [mianshi-pc-views](https://github.com/jiangshang-dev/mianshi-pc-views)，点右上角 **Star**。
2. Star 完成后再执行 `git clone`。
3. 不准备 Star 的，请不要克隆本仓库。

四端分开维护。要用哪一端，就先给哪一端 Star。

| 端 | 仓库 | 什么时候 Star |
| --- | --- | --- |
| PC 网站（本仓库） | [jiangshang-dev/mianshi-pc-views](https://github.com/jiangshang-dev/mianshi-pc-views) | 阅读或启动网站之前 |
| 鸿蒙 App | [jiangshang-dev/mianshi](https://github.com/jiangshang-dev/mianshi) | 对照手机端或接下载页之前 |
| 服务端 | [jiangshang-dev/mianshi-boot](https://github.com/jiangshang-dev/mianshi-boot) | 联调接口之前 |
| 管理后台 | [jiangshang-dev/mianshi-views](https://github.com/jiangshang-dev/mianshi-views) | 改运营数据或菜单之前 |

只克隆本仓库、不启动服务端，页面能打开，题库和登录不会通。

## 四端怎么配合

```text
鸿蒙 App                         PC 网站（本仓库）
同一套 co_app_user / 同一套 /api
        \                              /
         \                            /
          +-------- mianshi-boot -----+
          Spring Boot  /jeecg-boot
                       |
                 管理后台 mianshi-views
                 另一套账号 sys_user
```

| 端 | 谁在用 | 登录 |
| --- | --- | --- |
| 鸿蒙 App | 手机、平板上的学习者 | App 用户，JWT |
| PC 网站 | 浏览器里的学习者 | 与 App 同一套用户。密码、邮箱验证码、注册 |
| 服务端 | 上面两端和后台 | `/api/**` 给 App 和 PC，Admin 接口给后台 |
| 管理后台 | 运营 | `admin`，与 App 用户不是一张表 |

PC 请求带 `Authorization: Bearer` 和 `X-Login-Device: PC Web`，登录体里的 `clientSource` 为 `pc`。不要拿后台的 `admin / 123456` 登录这个网站。

## 站点有什么

路由在 `src/router/index.ts`。需要登录的页面未带 token 时会去 `/login`，并带上 `redirect`。

| 路径 | 页面 | 说明 |
| --- | --- | --- |
| `/` | 首页 | 题库、图书、专栏、AI 面试入口 |
| `/question`、`/bank/:id` | 题库 / 题目详情 | 分类刷题，详情里可向 AI 追问 |
| `/ai-interview`、`/interview/session` | AI 面试 | 选岗位后进入会话，会话页需要登录 |
| `/column`、`/blog/:id`、`/blog/compose` | 专栏 | 阅读、评论；发文需要登录 |
| `/forum`、`/square/:id` | 广场 | 帖子、回复、举报 |
| `/book`、`/book/:id` | 技术图书 | 列表与在线翻页，进度回写服务端 |
| `/mall` 及订单、地址 | 积分商城 | 商品、兑换、订单、收货地址 |
| `/member`、`/member/pay` | 会员 | 套餐与支付宝支付 |
| `/search` | 搜索 | 题目、专栏、图书、帖子 |
| `/profile`、`/favorites` | 个人中心 / 收藏 | 需要登录 |
| `/download` | 下载 App | 跳转鸿蒙应用市场 |
| `/login`、`/register`、`/forgot-password` | 账号 | 密码、邮箱验证码、重置密码 |
| `/about`、`/terms`、`/privacy`、`/contact` | 站点说明 | 关于、协议、隐私、联系 |

题目助手走 `POST /api/ai/chat`，模拟面试走 `POST /api/ai/interview`，两边都是 SSE。开发代理对流式响应关了缓冲。

## 技术栈

| 项 | 版本 |
| --- | --- |
| Vue | 3.5 |
| Vite | 6 |
| TypeScript | 5.8 |
| UI | Ant Design Vue 4.2 |
| 状态 | Pinia 2 |
| 路由 | Vue Router 4 |
| 请求 | Axios，AI 用 `fetch` 读 SSE |
| 正文 | markdown-it、md-editor-v3 |
| 图书 | pdf.js、page-flip |
| 包管理 | npm |
| Node.js | 20+ |

开发端口 **5173**。`npm run dev` 时代理到 `.env.development` 里的 `VITE_APP_API_BASE_URL`，浏览器请求本身不写死后端域名。

## 环境

先启动服务端，库和 `dev` profile 见 [mianshi-boot](https://github.com/jiangshang-dev/mianshi-boot)。

| 依赖 | 要求 |
| --- | --- |
| Node.js | 20+ |
| npm | 10+ |
| 服务端 | `http://localhost:8080/jeecg-boot` 可访问 |
| 浏览器 | Chrome 或 Edge 最新两个版本 |

本地接口地址在 `.env.development`：

```bash
VITE_APP_API_BASE_URL=http://localhost:8080/jeecg-boot
```

生产构建读 `.env.production`，默认接口是 `https://www.mianshi-offer.cn/jeecgboot`。换成自己的域名时只改这个变量。上下文要和 Nginx 反代一致，服务端实际上下文是 `/jeecg-boot`。

`VITE_HARMONY_STORE_URL` 是下载页用的应用市场地址，对应鸿蒙包名 `com.xiaobai.mianshi`。

## 启动

```bash
git clone https://github.com/jiangshang-dev/mianshi-pc-views.git
cd mianshi-pc-views
npm install
npm run dev
```

浏览器打开 <http://localhost:5173> 。

用网站上的注册，或用已经在鸿蒙 App 注册过的账号登录。登录成功后，收藏、打卡、简历、会员和 PC 是同一份数据。

服务端不在本机时，改 `.env.development` 的 `VITE_APP_API_BASE_URL`，然后重启 `npm run dev`。Vite 会把 `/api`、`/user/**`、`/sys`、`/jeecg-boot`、`/jeecgboot` 和客服 WebSocket `/csSocket` 转到这个地址。

## 构建

```bash
npm run build
npm run preview
```

`build` 会先跑 `vue-tsc`。类型没过，不会产出 `dist/`。

部署时把 `dist/` 交给 Nginx。页面走 History 路由，未知路径要回到 `index.html`。接口反代到服务端；图书 PDF 若在阿里云 OSS，生产环境需要与开发代理 `/oss-proxy` 对齐的同源反代，否则 pdf.js 会因跨域拉取失败。

## 目录

```text
src
├── views          页面：home question bank interview column blog forum book mall member user auth site
├── components     顶栏、题卡、搜索、客服浮窗、登录表单
├── api            与服务端 /api、/user 对齐的请求
├── router         路由与登录拦截
├── stores         当前用户
├── types          与 App 对齐的模型
└── utils          token、SSE、SEO
.env.development   本地接口
.env.production    生产接口
vite.config.ts     端口 5173 与代理
```

改一个学习者能看到的字段时，服务端、本仓库的 `src/types` 和 `src/api`、鸿蒙端模型一起改。管理后台的表格是给运营看的，不会自动出现在这个网站上。

## 和另外三端的边界

| 事项 | 放在哪里 |
| --- | --- |
| 浏览器页面、SEO、PC 支付跳转 | 本仓库 |
| 手机页面、听题、语音面试 | [mianshi](https://github.com/jiangshang-dev/mianshi) |
| 接口、表、AI、支付回调 | [mianshi-boot](https://github.com/jiangshang-dev/mianshi-boot) |
| 题目审核、订单发货、菜单权限 | [mianshi-views](https://github.com/jiangshang-dev/mianshi-views) |

## 本地排错

| 现象 | 先看 |
| --- | --- |
| 页面能开，接口全失败 | 服务端是否在 8080，`VITE_APP_API_BASE_URL` 是否带 `/jeecg-boot` |
| 用 `admin / 123456` 登不进 | 这是后台账号。PC 用注册用户，或 App 里同一个账号 |
| 登录后马上回登录页 | token 未被服务端接受，或接口返回 401 |
| 题目 AI 没有逐字输出 | 代理是否把 `text/event-stream` 的缓冲关掉，服务端 `LLM_API_KEY` 是否已配置 |
| 图书打不开 | `/oss-proxy` 是否指到实际 OSS，目标主机是否在允许列表内 |
| `npm run build` 失败 | 先看 `vue-tsc` 报错，再看 Node 是否为 20+ |
