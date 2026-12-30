---
title: 博客开张：用 Hexo + Cloudflare Pages 搭建技术笔记
date: 2026-12-30 20:00:00
updated: 2026-12-30 20:00:00
tags:
  - Hexo
  - Cloudflare Pages
  - 建站
categories:
  - 教程
description: 记录这个博客的搭建过程：Hexo 生成静态页面，Butterfly 主题提供分类、标签和深色模式，Cloudflare Pages 负责免费托管。
---

这个博客使用 **Hexo** 生成静态页面，配合 **Butterfly** 主题，托管在 **Cloudflare Pages** 上。

## 为什么选这套组合

- **Hexo**：基于 Node.js 的静态博客框架，写 Markdown 就能发布，主题生态成熟。
- **Butterfly**：自带分类、标签、本地搜索和深色模式切换，界面美观。
- **Cloudflare Pages**：连接 Git 仓库后自动构建发布，免费 HTTPS，无需服务器。

## 日常工作流

```bash
# 新建文章
hexo new post "我的新文章"

# 本地预览（http://localhost:4000）
npm run server

# 生成静态文件到 public/
npm run build
```

写完 Markdown 后推送到 GitHub，Cloudflare Pages 会自动重新构建并上线。

> 提示：文章头部用 `categories` 和 `tags` 声明分类与标签，主题会自动生成对应的归档页面。
