# IKNOW · 代码笔记

一个科幻风格的代码博客前端：Next.js 16（App Router / RSC / Cache Components）+ Tailwind CSS v4 + 自托管字体，数据来自 `iknow_backend`（FastAPI）。提供**浅色（默认，纸面/蓝图）**与**深色（深空）**两套主题，可切换。

## 快速开始

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm run lint
```

## 路由

| 路径 | 说明 |
| --- | --- |
| `/` | 首页：英雄区、最新一篇、标签矩阵、最近记录 |
| `/posts` | 文章库：关键词 + 标签交叉筛选、分页 |
| `/posts/[id]` | 文章详情：正文排版、目录、阅读进度、相邻文章 |
| `/tags` | 标签矩阵：每个标签的条目数与主题说明 |
| `/login` | 作者登录（服务端 Action 换取令牌） |

