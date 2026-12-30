# 技术笔记（eternalnan-tech-notes）

个人技术笔记博客，基于 **Hexo 8 + Butterfly 5.7**，已部署在 **Cloudflare Pages**。

- 线上地址：<https://eternalnan-tech-notes.pages.dev>
- 源码仓库：<https://github.com/eternalnan/eternalnan-tech-notes>
- 托管项目：Cloudflare Pages 项目 `eternalnan-tech-notes`（Wrangler Direct Upload）

## 已启用的功能

- 分类与标签：文章头部填写 `categories` / `tags`，自动生成归档与聚合页；侧边栏展示分类、标签云与最近文章
- 深色模式：右上角主题按钮切换（月亮/太阳图标），默认跟随系统设置；选择结果保存在浏览器 localStorage
- 本地搜索：基于 `hexo-generator-searchdb`，构建时生成 `search.xml`，无需任何搜索服务
- 文章目录（TOC）、代码块高亮与一键复制、阅读模式、相关文章、评论区（默认关闭）
- 所有主题与第三方静态资源均已本地化（`hexo-butterfly-extjs`），页面运行时不再请求 jsDelivr / busuanzi 等外部服务
- 自定义渐变页头、深色页脚，以及 GitHub 头像与 N 字母 favicon（位于 `source/img/`）
- 友链页：`/flink/` 原生卡片样式，数据在 `source/_data/link.yml` 中维护（当前为 3 个示例站点）

## 目录结构

```text
tech-blog/
├─ source/
│  ├─ _posts/              # 文章（Markdown）
│  ├─ categories/index.md  # 分类页（type: categories）
│  ├─ tags/index.md        # 标签页（type: tags）
│  ├─ about/index.md       # 关于页
│  ├─ flink/index.md       # 友链页（type: link）
│  ├─ _data/link.yml       # 友链数据（分组 + 站点列表）
│  ├─ css/custom.css       # 站点自定义样式
│  └─ img/                 # avatar.jpg / favicon.svg / flinks/ 友链头像
├─ scaffolds/              # 新建文章/页面的模板
├─ scripts/                # 本地 Hexo 插件：Cloudflare Pages deployer
├─ tools/                  # 辅助脚本（主题配置生成、无头浏览器自检）
├─ _config.yml             # Hexo 站点配置
├─ _config.butterfly.yml   # Butterfly 主题配置
└─ package.json
```

## 本地开发

需要 Node.js 20+（推荐 22）以及 npm。

```bash
npm install          # 首次使用安装依赖
npm run server       # 本地预览 http://localhost:4000
npm run build        # 构建静态文件到 public/
npm run clean        # 清理缓存与 public/
```

## 可视化后台（Hexo Admin Panel）

已安装并启用 [hexo-admin-panel](https://github.com/Skylarrkuo/hexo-admin-panel) v3.5.2：它直接运行在本地 Hexo 服务进程里，读写 Markdown / YAML，不需要数据库，也不需要额外后端。

### 启动与登录

```bash
npm run server
```

浏览器打开 <http://localhost:4000/admin>：

- 用户名：`admin`
- 初始密码：保存在本地 `.hexo-admin/initial-password.txt`（`.hexo-admin/` 已被 git 忽略，请勿提交）
- 首次登录后请到后台「账户与安全 → 修改密码」设置一个不少于 12 位的新密码，之后可以删除该初始密码文件

> 后台只在你本机的 `hexo server` 运行时存在，停止服务后 `/admin` 即不可访问；线上静态站点不会公开后台。请不要把 `/admin` 直接暴露到公网，远程使用请置于 HTTPS、可信反向代理或私有网络之后。

### 后台能做什么

- **文章管理**：新建（可选 `scaffolds/` 模板）、Markdown 分栏编辑与预览、Front Matter 表单、草稿/待审核/定时/已发布工作流、搜索与批量操作
- **分类与标签**：可搜索、可创建的选择器，以及分类标签中心
- **页面与菜单**：管理 `source/**/index.md` 等独立页面
- **媒体资源**：图片上传与压缩等（默认管理 `source/images/`）
- **真实主题预览**：用当前 Butterfly 主题临时构建并展示最终页面
- **发布中心**：内容检查 → 构建 → 部署 → 线上验证；部署通过本地 `scripts/deploy-cloudflare-pages.js`（`cfpages` deployer）上传到 Cloudflare Pages
- **恢复中心**：历史版本、差异比较与回收站（保存在 `.hexo-admin/`）

修改站点/主题配置后需要重启 Hexo 服务才能生效。`_admin-config.yml` 仅用于首次初始化，密码迁移到 `.hexo-admin/state.yml` 后会被自动移除明文；两者都已加入 `.gitignore`。

### 用命令行写一篇新文章（可选）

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
- 写完执行 `npm run deploy` 即可更新线上站点。

### 修改友链

编辑 `source/_data/link.yml`：

```yaml
- class_name: 友情链接
  class_desc: 一些常用的技术站点
  link_list:
    - name: 站点名称
      link: https://example.com/
      avatar: /img/flinks/example.png   # 也可以直接写完整的 https:// 头像地址
      descr: 一句话简介
```

- 可以有多组 → 多段 `- class_name` 分组
- 头像建议使用正方形图片；本地头像放在 `source/img/flinks/`，也可以直接填写外链 URL
- 菜单入口在 `_config.butterfly.yml` 的 `menu` 中（`友链: /flink/ || fas fa-link`）
- 修改后执行 `npm run deploy`（或在后台重新构建并发布）上线
## 发布部署

本项目当前通过 **Wrangler Direct Upload** 部署（本机已登录 Cloudflare，可直接发布）：

```bash
npm run deploy
# 等价于：hexo generate && hexo deploy
# 最终通过本地 scripts/deploy-cloudflare-pages.js 调用 wrangler pages deploy public --project-name eternalnan-tech-notes --branch main
```

在另一台机器首次发布前，先登录 Cloudflare（推荐设备码流程，不依赖 localhost 回调端口）：

```bash
npx wrangler login --device
```

### 想要 git push 自动部署？

当前 Pages 项目是 Direct Upload 类型，Cloudflare 不支持把已有的 Direct Upload 项目改为 Git 集成。如需推送即自动发布，可以在 Cloudflare Dashboard 新建一个 Pages 项目并通过 Git 连接仓库：

- 仓库：`eternalnan/eternalnan-tech-notes`，分支 `main`
- Build command：`npm run build`
- Build output directory：`public`
- Root directory：留空
- 环境变量（可选但推荐）：`NODE_VERSION` = `22`

之后把 `_config.yml` 里的 `url` 换成新项目的 `*.pages.dev` 地址即可；或者继续使用当前的 `npm run deploy` 手动发布。

### 以后绑定自己的域名

在 Pages 项目的 **Custom domains** 添加域名，按提示在域名托管商处添加 CNAME，等待 HTTPS 证书签发即可。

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

## 自检

`node tools/verify-site.cjs` 会在本地预览服务器运行时（`http://127.0.0.1:4000`）用无头 Edge 检查首页、深色模式切换、文章页、分类/标签页、搜索与移动端，并把截图和报告输出到 `preview/`。设置环境变量 `SITE=https://eternalnan-tech-notes.pages.dev` 可对线上站点运行同一套检查。仅用于开发验证，`preview/` 已被 git 忽略。
