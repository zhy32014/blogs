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
| `tags` | 否 | 标签数组，如 `[前端, V8]` |
| `excerpt` | 否 | 卡片摘要，支持 Markdown 行内语法 |
| `mins` | 否 | 阅读时长，如 `8 min` |
| `pinned` | 否 | 为 `true` 时作为置顶文章显示（只取第一篇） |

保存后 `npm run dev` 页面会自动刷新。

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
