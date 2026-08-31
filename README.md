# 像素灾厄 · CALAMITY PIXEL

以《泰拉瑞亚》灾厄模组 + 众神之怒（索琳）为视觉风格的技术博客，基于 **Vite + 原生 JS** 搭建。

内容用 **Markdown** 编写，放在 `posts/` 目录下，构建时自动渲染成页面。

## 一、启动

需要先安装 [Node.js](https://nodejs.org/)（18+）。

```bash
cd calamity-blog
npm install        # 首次安装依赖
npm run dev        # 本地开发，浏览器打开提示的地址（默认 http://localhost:5173）
```

## 二、写一篇新文章

1. 在 `posts/` 目录下新建一个 `.md` 文件，文件名建议用「数字-标题」，例如 `004-css-specificity.md`。
2. 文件顶部写 frontmatter（用 `---` 包裹）：

```md
---
title: 文章标题
date: 2026-08-20
tags: [前端, CSS]
excerpt: 一句话摘要（会显示在卡片上，支持 **Markdown**）。
mins: 8 min
pinned: false
---

正文从这一行开始，用标准 Markdown 语法写作。
支持：标题、列表、表格、引用、**加粗**、`行内代码`、链接、图片，以及带语法高亮的代码块：

```go
package main
func main() {}
```
```

字段说明：

| 字段 | 必填 | 说明 |
|------|------|------|
| `title` | 是 | 文章标题（也可省略，用正文第一个 `#` 作为标题） |
| `date` | 是 | 日期，用于排序（格式 `YYYY-MM-DD`） |
| `category` | 建议填 | **主分类**，一篇一个。决定筛选栏的分类项（不填则归入「未分类」） |
| `tags` | 否 | 细标签数组，如 `[Go, Gin]`。只显示在卡片上，不进筛选栏 |
| `excerpt` | 否 | 卡片摘要，支持 Markdown 行内语法 |
| `mins` | 否 | 阅读时长，如 `8 min` |
| `pinned` | 否 | 为 `true` 时作为置顶文章显示（只取第一篇） |
| `slug` | 否 | 文章网址标识。不填则用文件名去掉前导数字（`001-backend-stack.md` → `backend-stack`） |

保存后 `npm run dev` 页面会自动刷新。

## 二·五、文章管理功能

**按时间排列**：文章列表和归档都按 `date` 严格倒序（新的在前），同一天按标题排序。

**分类自选**：分类由你在每篇文章的 `category` 字段指定，一篇一个主分类。筛选栏只显示这些主分类（带文章数），点击即筛选。

```md
---
title: 我的文章
category: 后端          # ← 主分类，进筛选栏
tags: [Go, Gin]         # ← 细标签，只显示在卡片上
---
```

想调整**筛选栏的排列顺序**，编辑 [src/main.js](src/main.js) 顶部的 `CATEGORY_ORDER`：

```js
const CATEGORY_ORDER = ['后端', '前端', '系统编程', '架构'];
```

列在里面的按此顺序排；没列出的按文章数自动排在后面，「未分类」始终最后。文章详情里的分类徽章也可点击跳转到该分类。

**URL 直达**：使用 hash 路由，可直接分享/收藏链接：

| 网址 | 效果 |
|------|------|
| `你的域名/` | 首页 |
| `你的域名/#/post/backend-stack` | 直接打开这篇文章 |
| `你的域名/#/category/前端` | 只看「前端」分类 |
| `你的域名/#/category/后端/post/backend-stack` | 分类视图下打开文章 |

带 `#/post/` 或 `#/tag/` 访问时会自动跳过启动屏，直接显示内容；打开文章时浏览器标签标题也会同步变化，方便收藏。

> 用 hash 路由（而非 `/post/xxx` 这种路径）是因为它在任意静态托管上都不需要服务端重写规则，GitHub Pages / OSS / Netlify 都能直接用。

## 三、构建与部署

```bash
npm run build      # 产出静态文件到 dist/ 目录
npm run preview    # 本地预览构建结果
```

`dist/` 目录就是最终要部署的静态文件，可以发布到任意静态托管：

- **GitHub Pages / Netlify / Vercel**：把整个项目推到 Git 仓库，平台会自动执行 `npm run build` 并部署（更新 = `git push`）。
- **阿里云 OSS / 腾讯云 COS**：把 `dist/` 里的文件上传即可。

> `vite.config.js` 里已设置 `base: './'`，所以产物用相对路径，可部署到任意子目录。

## 四、目录结构

```
calamity-blog/
├── index.html          # 页面骨架（顶栏/主视觉/列表/弹层）
├── src/
│   ├── style.css       # 像素灾厄皮肤（全部样式）
│   └── main.js         # 加载 posts/*.md、渲染列表与正文、交互
├── posts/              # 你的文章，Markdown 源文件（更新这里即可）
│   ├── 001-backend-stack.md
│   ├── 002-v8-internals.md
│   └── 003-rust-ownership.md
├── vite.config.js
└── package.json
```
