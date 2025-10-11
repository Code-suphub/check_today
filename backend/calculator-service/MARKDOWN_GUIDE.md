# 文章 Markdown 渲染指南

## 📝 概述

本项目支持 **Markdown** 和 **HTML** 两种内容格式，推荐使用 **Markdown** 以获得更好的跨平台体验。

---

## 🎯 为什么选择 Markdown？

### 1. 小程序端优势 ⭐⭐⭐⭐⭐

✅ **适合小程序渲染**
- 小程序有专门的 `<rich-text>` 组件和第三方 Markdown 解析库
- 轻量级，渲染性能好
- 支持自定义样式

✅ **推荐库**：
```javascript
// 小程序端推荐使用
// 1. Towxml - 功能强大，样式丰富
//    https://github.com/sbfkcel/towxml

// 2. mp-html - 轻量级，性能好
//    https://github.com/jin-yufeng/mp-html

// 3. wemark - 简单易用
//    https://github.com/TooBug/wemark
```

### 2. 移动端 Web 优势 ⭐⭐⭐⭐⭐

✅ **完美适配**
- H5 页面可以使用 `marked.js` 等成熟库
- 体积小，加载快
- 样式灵活

✅ **推荐库**：
```javascript
// 移动端 H5 推荐
import marked from 'marked'
import DOMPurify from 'dompurify'

// 渲染
const html = marked.parse(markdown)
const cleanHTML = DOMPurify.sanitize(html)
```

### 3. 后台管理端优势 ⭐⭐⭐⭐⭐

✅ **编辑器丰富**
- Vditor - 功能全面
- ByteMD - 现代化
- Editor.js - 可视化

---

## 🛠️ 使用方式

### 后端 API

#### 1. 创建 Markdown 文章

```bash
POST /api/v1/articles
Content-Type: application/json

{
  "title": "Markdown 使用指南",
  "author": "系统管理员",
  "summary": "这是一篇 Markdown 格式的文章",
  "content": "# 标题\\n\\n这是**Markdown**内容",
  "content_type": "markdown",  // 指定为 markdown
  "category": "技术",
  "tags": ["markdown", "教程"],
  "status": 2
}
```

#### 2. 创建 HTML 文章

```bash
POST /api/v1/articles
Content-Type: application/json

{
  "title": "HTML 格式文章",
  "content": "<h1>标题</h1><p>这是HTML内容</p>",
  "content_type": "html",  // 指定为 html
  "status": 2
}
```

#### 3. 默认行为

如果不指定 `content_type`，**默认使用 `markdown`**。

---

## 📱 小程序端实现

### 方案 A: Towxml（推荐）

```javascript
// 1. 安装
npm install --save towxml

// 2. 在 app.js 中引入
const Towxml = require('/path/to/towxml/index')

App({
  onLaunch: function () {
    this.towxml = new Towxml()
  },
  towxml: null
})

// 3. 在页面中使用
// article-detail.js
Page({
  data: {
    article: null
  },
  
  onLoad(options) {
    this.fetchArticle(options.id)
  },
  
  async fetchArticle(id) {
    const res = await wx.request({
      url: `https://api.yourdomain.com/api/v1/articles/${id}`,
      method: 'GET'
    })
    
    const article = res.data.article
    
    // 根据 content_type 决定渲染方式
    if (article.content_type === 'markdown') {
      const towxml = getApp().towxml
      const result = towxml.toJson(article.content, 'markdown')
      
      this.setData({
        article: result
      })
    } else {
      // HTML 渲染
      this.setData({
        article: {
          type: 'html',
          content: article.content
        }
      })
    }
  }
})

// article-detail.wxml
<view class="article-container">
  <view class="article-title">{{article.title}}</view>
  
  <!-- Markdown 渲染 -->
  <towxml nodes="{{article}}" wx:if="{{article.content_type === 'markdown'}}" />
  
  <!-- HTML 渲染 -->
  <rich-text nodes="{{article.content}}" wx:else />
</view>
```

### 方案 B: mp-html（轻量级）

```javascript
// 1. 安装
npm install --save mp-html

// 2. 在页面 json 中引入
{
  "usingComponents": {
    "mp-html": "mp-html"
  }
}

// 3. 使用
// article-detail.wxml
<mp-html content="{{articleContent}}" markdown="{{isMarkdown}}" />

// article-detail.js
Page({
  data: {
    articleContent: '',
    isMarkdown: true
  },
  
  async onLoad(options) {
    const res = await wx.request({
      url: `https://api.yourdomain.com/api/v1/articles/${options.id}`
    })
    
    const article = res.data.article
    
    this.setData({
      articleContent: article.content,
      isMarkdown: article.content_type === 'markdown'
    })
  }
})
```

---

## 🌐 H5 端实现

### 使用 marked.js

```typescript
// ArticleDetail.tsx
import React, { useEffect, useState } from 'react'
import { marked } from 'marked'
import DOMPurify from 'dompurify'
import './article.css'

interface Article {
  id: number
  title: string
  content: string
  content_type: string
}

const ArticleDetail: React.FC = () => {
  const [article, setArticle] = useState<Article | null>(null)
  
  useEffect(() => {
    fetchArticle()
  }, [])
  
  const fetchArticle = async () => {
    const res = await fetch('/api/v1/articles/1')
    const data = await res.json()
    setArticle(data.article)
  }
  
  const renderContent = () => {
    if (!article) return null
    
    if (article.content_type === 'markdown') {
      // Markdown 渲染
      const html = marked.parse(article.content)
      const cleanHTML = DOMPurify.sanitize(html)
      return <div dangerouslySetInnerHTML={{ __html: cleanHTML }} />
    } else {
      // HTML 渲染
      const cleanHTML = DOMPurify.sanitize(article.content)
      return <div dangerouslySetInnerHTML={{ __html: cleanHTML }} />
    }
  }
  
  return (
    <div className="article-container">
      <h1>{article?.title}</h1>
      <div className="article-content">
        {renderContent()}
      </div>
    </div>
  )
}

export default ArticleDetail
```

---

## 💻 管理后台编辑器

### 推荐：Vditor

```typescript
// ArticleEditor.tsx
import React, { useRef, useEffect } from 'react'
import Vditor from 'vditor'
import 'vditor/dist/index.css'

const ArticleEditor: React.FC = () => {
  const vditorRef = useRef<Vditor>()
  
  useEffect(() => {
    const vditor = new Vditor('vditor', {
      height: 600,
      mode: 'wysiwyg',
      placeholder: '请输入文章内容（Markdown格式）',
      theme: 'classic',
      preview: {
        theme: {
          current: 'light'
        }
      },
      after: () => {
        vditorRef.current = vditor
      }
    })
    
    return () => vditor.destroy()
  }, [])
  
  const handleSave = async () => {
    const markdown = vditorRef.current?.getValue()
    
    await fetch('/api/v1/articles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'My Article',
        content: markdown,
        content_type: 'markdown',  // 重要！
        status: 2
      })
    })
  }
  
  return (
    <div>
      <div id="vditor"></div>
      <button onClick={handleSave}>保存文章</button>
    </div>
  )
}

export default ArticleEditor
```

---

## 🎨 Markdown 样式

### 小程序自定义样式

```css
/* article.wxss */
.markdown-body {
  font-size: 16px;
  line-height: 1.6;
  color: #333;
}

.markdown-body h1 {
  font-size: 24px;
  font-weight: bold;
  margin: 20px 0 10px;
}

.markdown-body h2 {
  font-size: 20px;
  font-weight: bold;
  margin: 16px 0 8px;
}

.markdown-body p {
  margin: 8px 0;
}

.markdown-body code {
  background: #f5f5f5;
  padding: 2px 6px;
  border-radius: 3px;
  font-family: 'Courier New', monospace;
}

.markdown-body pre {
  background: #f5f5f5;
  padding: 12px;
  border-radius: 6px;
  overflow-x: auto;
}

.markdown-body blockquote {
  border-left: 4px solid #ddd;
  padding-left: 12px;
  color: #666;
  margin: 12px 0;
}

.markdown-body img {
  max-width: 100%;
  height: auto;
  border-radius: 6px;
  margin: 12px 0;
}
```

---

## 📊 性能对比

| 方案 | 包大小 | 渲染速度 | 功能丰富度 | 小程序兼容 |
|------|--------|----------|------------|-----------|
| Towxml | ~30KB | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ✅ 完美 |
| mp-html | ~15KB | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ✅ 完美 |
| wemark | ~10KB | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | ✅ 完美 |
| rich-text | 0KB | ⭐⭐⭐ | ⭐⭐ | ⚠️ 功能有限 |

---

## 🔐 安全性

### XSS 防护

**前端必须进行 HTML 净化：**

```javascript
// 小程序端
import xss from 'xss'
const cleanContent = xss(article.content)

// H5 端
import DOMPurify from 'dompurify'
const cleanHTML = DOMPurify.sanitize(html)
```

**后端已实现：**
- 输入验证
- 内容长度限制
- SQL 注入防护（GORM）

---

## 🚀 最佳实践

### 1. 推荐使用 Markdown

✅ 原因：
- 语法简单，易于编写
- 跨平台兼容性好
- 文件体积小
- 可读性强
- 便于版本管理

### 2. 内容存储

```
content: 存储 Markdown 原始文本
content_type: 标记为 'markdown'
content_html: 可选，可以在后端预渲染（未来扩展）
```

### 3. 渲染时机

- **小程序/H5**: 前端实时渲染（性能好，样式灵活）
- **后台管理**: 所见即所得编辑器

### 4. 图片处理

```markdown
# Markdown 中使用图片
![图片描述](https://cdn.yourdomain.com/images/xxx.jpg)

# 建议
- 图片上传到 CDN
- 使用相对路径
- 添加 alt 描述
- 控制图片大小
```

---

## 📚 Markdown 语法示例

### 标题
```markdown
# 一级标题
## 二级标题
### 三级标题
```

### 强调
```markdown
**粗体**
*斜体*
~~删除线~~
```

### 列表
```markdown
- 无序列表项 1
- 无序列表项 2

1. 有序列表项 1
2. 有序列表项 2
```

### 代码
```markdown
`行内代码`

\`\`\`javascript
// 代码块
const hello = 'world'
\`\`\`
```

### 链接和图片
```markdown
[链接文字](https://example.com)
![图片描述](https://example.com/image.jpg)
```

### 表格
```markdown
| 列1 | 列2 | 列3 |
|-----|-----|-----|
| 值1 | 值2 | 值3 |
```

### 引用
```markdown
> 这是一段引用文字
```

---

## 🎯 总结

### Markdown vs HTML

| 特性 | Markdown | HTML |
|------|----------|------|
| 易用性 | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ |
| 可读性 | ⭐⭐⭐⭐⭐ | ⭐⭐ |
| 功能性 | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| 安全性 | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ |
| 性能 | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ |

**推荐：90% 的场景使用 Markdown，复杂排版才考虑 HTML**

---

## 📦 数据库迁移

```bash
# 执行迁移脚本
cd backend/calculator-service
psql $DATABASE_URL -f scripts/update_articles_markdown.sql
```

---

## 🔗 相关资源

- [Markdown 官方语法](https://daringfireball.net/projects/markdown/)
- [GitHub Flavored Markdown](https://github.github.com/gfm/)
- [Towxml 文档](https://github.com/sbfkcel/towxml)
- [mp-html 文档](https://github.com/jin-yufeng/mp-html)
- [marked.js 文档](https://marked.js.org/)
- [Vditor 文档](https://github.com/Vanessa219/vditor)

---

**版本**: 1.0.0  
**更新时间**: 2025-10-11  
**作者**: Calculator Team
