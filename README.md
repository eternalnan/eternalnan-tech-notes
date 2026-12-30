# 技术笔记（eternalan-tech-notes）

个人技术笔记博客，基于 **Hexo 8 + Butterfly 5.7**，托管在 **Cloudflare Pages**。

- 线上地址（部署后）：<https://eternalan-tech-notes.pages.dev>（项目名以 Cloudflare Pages 实际创建为准）
- 源码仓库：<https://github.com/eternalan/eternalan-tech-notes>

## 已启用的功能

- 分类与标签：文章头部填写 `categories` / `tags`，自动生成归档与聚合页；侧边栏展示分类、标签云与最近文章
- 深色模式：右上角主题按钮切换（月亮/太阳图标），默认跟随系统设置；选择结果保存在浏览器 localStorage
- 本地搜索：基于 `hexo-generator-searchdb`，构建时生成 `search.xml`，无需任何搜索服务
- 文章目录（TOC）、代码块高亮与一键复制、阅读模式、相关文章、评论区（默认关闭）
- 所有主题与第三方静态资源均已本地化（`hexo-butterfly-extjs`），页面运行时不再请求 jsDelivr / busuanzi 等外部服务
- 自定义渐变页头、深色页脚与 N 字母头像 / favicon（SVG，位于 `source/img/`）

## 目录结构

```text
tech-blog/
├─ source/
│  ├─ _posts/              # 文章（Markdown）
│  ├─ categories/index.md  # 分类页（type: categories）
│  ├─ tags/index.md        # 标签页（type: tags）
│  ├─ about/index.md       # 关于页
│  ├─ css/custom.css       # 站点自定义样式
│  └─ img/                 # avatar.svg / favicon.svg
├─ scaffolds/              # 新建文章/页面的模板
├─ tools/                  # 辅助脚本（主题配置生成、无头浏览器自检）
├─ _config.yml             # Hexo 站点配置
├─ _config.butterfly.yml   # Butterfly 主题配置
└─ package.json
```

## 本地开发

需要 Node.js 18+（推荐 20 或 22）以及 npm。

```bash
npm install          # 首次使用安装依赖
npm run server       # 本地预览 http://localhost:4000
npm run build        # 构建静态文件到 public/
npm run clean        # 清理缓存与 public/
```

### 写一篇新文章

```bash
npx hexo new post "文章标题"
# 或：npm run new -- "文章标题"
```

编辑 `source/_posts/文章标题.md`，文件头部格式示例：

```markdown
---
title: 文章标题
date: 2026-12-30 20:00:00
tags:
  - Hexo
  - Git
categories:
  - 笔记
description: 显示在首页列表里的摘要
---

正文……
```

- 同一篇文章可以属于多个分类；分类与标签会自动出现在列表中，并生成 `/categories/xxx/`、`/tags/xxx/` 页面。
- 写完执行 `git add . && git commit -m "post: 新文章" && git push`，Cloudflare Pages 会自动重新构建发布。

## 主题与站点配置速查

| 想改什么 | 改哪里 |
| --- | --- |
| 站点标题、作者、描述、url、语言、永久链接 | `_config.yml` |
| 导航菜单、头图高度、头像、公告、侧边栏卡片 | `_config.butterfly.yml` |
| 深色模式 / 自动跟随系统 | `_config.butterfly.yml` → `darkmode`（`autoChangeMode: 1` 跟随系统） |
| 本地搜索 | `_config.butterfly.yml` → `search`（`use: local_search`） |
| 评论系统 | `_config.butterfly.yml` → `comments`（当前为空，未启用） |
| 页头、页脚、强调色等自定义 CSS | `source/css/custom.css` |

> `_config.butterfly.yml` 基于主题默认配置精简修改；`tools/init-butterfly-config.cjs` 是生成它的脚本（升级主题后可重新生成后手工比对）。

## 部署到 Cloudflare Pages

推荐使用 **Git 集成**（推送即自动发布）。

1. 登录 <https://dash.cloudflare.com>，进入 **Workers & Pages → Create application → Pages → Connect to Git**。
2. 授权 Cloudflare 访问 GitHub，选择仓库 `eternalan/eternalan-tech-notes`。
3. 构建设置：
   - Framework preset：`None`（或 `Hexo`）
   - Build command：`npm run build`
   - Build output directory：`public`
   - Root directory：留空（仓库根目录）
4. 环境变量（可选但推荐）：`NODE_VERSION` = `22`
5. 点击 **Save and Deploy**，等待构建完成，得到 `https://eternalan-tech-notes.pages.dev`。
6. 部署成功后，把 `_config.yml` 里的 `url` 改成实际地址并 `git push`。

### 直接上传版本（不接 Git）的备选方式

```bash
npx wrangler login
npm run build
npx wrangler pages deploy public --project-name=eternalan-tech-notes
```

### 以后绑定自己的域名

在 Pages 项目的 **Custom domains** 添加域名，按提示在域名托管商处添加 CNAME，等待 HTTPS 证书签发即可。

## 自检

`node tools/verify-site.cjs` 会在本地预览服务器运行时（`http://127.0.0.1:4000`）用无头 Edge 检查首页、深色模式切换、文章页、分类/标签页、搜索与移动端，并把截图和报告输出到 `preview/`。仅用于本地开发验证，`preview/` 已被 git 忽略。
