# IKNOW · 代码笔记

一个科幻风格的代码博客前端：Next.js 16（App Router / RSC / Cache Components）+ Tailwind CSS v4 + 自托管字体，数据来自 `iknow_backend`（FastAPI）。提供**浅色（默认，纸面/蓝图）**与**深色（深空）**两套主题，可切换。

## 快速开始

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm run lint
```

`.env.local`（已被 `.gitignore` 忽略）：

| 变量 | 说明 |
| --- | --- |
| `API_BASE_URL` | FastAPI 服务地址，默认 `http://127.0.0.1:8000`，仅服务端使用 |
| `NEXT_PUBLIC_MEDIA_BASE_URL` | 富文本 `/static` 图片对外 origin，留空则原样使用 |
| `SITE_URL` | 生成 metadata 绝对链接用 |

## 路由

| 路径 | 说明 |
| --- | --- |
| `/` | 首页：英雄区、最新一篇、标签矩阵、最近记录 |
| `/posts` | 文章库：关键词 + 标签交叉筛选、分页 |
| `/posts/[id]` | 文章详情：正文排版、目录、阅读进度、相邻文章 |
| `/tags` | 标签矩阵：每个标签的条目数与主题说明 |
| `/login` | 作者登录（服务端 Action 换取令牌） |

## 几个实现约定

- **令牌不进浏览器 JS**：access / refresh token 存在 httpOnly cookie；所有请求在服务端补 `Authorization` 头。
- **过期自动续期**：`proxy.ts` 检测到 access 过期但 refresh 尚存时，先换新令牌再渲染（失败则放行，由页面提示）。
- **正文是富文本 HTML**：`lib/content.ts` 负责净化、改写 `/static` 资源地址、给 h2/h3 注入锚点并抽取目录、统计阅读时长。
- **公开阅读优先**：请求优先匿名；后端若返回 401，页面渲染「需要访问凭证」面板而不是报错。
- **字体自托管**：`app/fonts/` 下的 woff2 由 `next/font/local` 加载，构建不依赖外网；中文走系统字体栈。
- **双主题**：`app/globals.css` 只有一个语义变量层（`--bg-void` / `--line` / `--ink` / `--glow`…），`html[data-theme="dark"]` 覆盖成深空配色；`@theme inline` 让 Tailwind 工具类引用这层变量，所以**组件里没有一处写死颜色**，加主题不需要改样式类。
- **主题不闪烁**：`<body>` 首个内联脚本在解析阶段读 `ik_theme` cookie 并写 `data-theme`，早于首帧绘制；服务端不读这个 cookie，避免与 `cacheComponents` 的「阻塞式数据」规则冲突。`ThemeSync` 只在属性缺失时兜底补一次。

## 后端现状（必须知道）

FastAPI 的 `blogs_router` / `tags_router` 挂了 `access_token_bearer`，**读接口也需要令牌**。因此当前未登录访问会看到 401 提示面板，登录后一切正常。

要让博客真正公开可读、并让标签筛选在服务端生效，需要后端的三处调整（详见交付说明）：放开读接口鉴权、给 `/blogs/list` 增加 `tags` 过滤、返回标签对象而非 id。
