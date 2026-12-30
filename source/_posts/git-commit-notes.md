---
title: 我常用的 Git 提交与排错命令
date: 2026-12-28 21:15:00
updated: 2026-12-30 12:00:00
tags:
  - Git
  - 效率工具
categories:
  - 笔记
description: 记录日常开发里高频使用的 Git 命令，包括提交、查看历史、撤销修改与分支同步。
---

日常开发中，这几个 Git 命令使用频率最高，记录下来备查。

## 提交与同步

```bash
git status
git add .
git commit -m "docs: 补充部署说明"
git push origin main
```

## 查看历史

```bash
# 单行历史 + 分支图
git log --oneline --graph --all -20
```

## 撤销修改

- 只撤销暂存：`git restore --staged <file>`
- 丢弃工作区修改：`git restore <file>`
- 修改最近一次提交信息：`git commit --amend`

## 常见问题

**推送被拒绝（non-fast-forward）**：先执行 `git pull --rebase origin main`，解决冲突后再推送。

**误删分支**：用 `git reflog` 找到之前的提交哈希，再 `git checkout -b <branch> <hash>` 恢复。
