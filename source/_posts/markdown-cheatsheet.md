---
title: 技术笔记常用的 Markdown 写法速查
date: 2026-12-29 10:30:00
updated: 2026-12-29 10:30:00
tags:
  - Markdown
  - 写作
categories:
  - 笔记
description: 整理写技术笔记时最常用的 Markdown 语法：标题、列表、引用、代码块、表格与链接。
---

写技术笔记时，下面这些 Markdown 语法最常用。

## 标题与强调

用 `##`、`###` 组织小节；**加粗**、*斜体*、`行内代码` 用于突出重点。

## 代码块

调用 API 的示例：

```javascript
async function fetchPosts() {
  const res = await fetch('/api/posts');
  return res.json();
}
```

## 表格

| 语法 | 效果 |
| --- | --- |
| `**文本**` | 加粗 |
| `` `code` `` | 行内代码 |
| `> 引用` | 引用块 |

## 引用与列表

> 好的笔记不是抄书，而是用自己的话把问题讲清楚。

1. 先记录结论
2. 再补充过程与命令
3. 最后附上参考链接

后续有新的写法会继续补充到这篇文章。
