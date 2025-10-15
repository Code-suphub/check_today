# 计算器管理后台

基于 React + Vite + Ant Design + ECharts 构建的现代化管理后台。

## 🚀 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

访问 http://localhost:3000

### 构建生产版本

```bash
npm run build
```

## 📁 项目结构

```
admin-front/
├── src/
│   ├── components/       # 组件
│   │   └── MainLayout.tsx
│   ├── pages/           # 页面
│   │   ├── Dashboard.tsx
│   │   ├── Users.tsx
│   │   └── Articles.tsx
│   ├── services/        # API 服务
│   │   └── api.ts
│   ├── types/           # TypeScript 类型
│   ├── utils/           # 工具函数
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── index.html
├── vite.config.ts
├── tsconfig.json
└── package.json
```

## ✨ 功能特性

### 1. Dashboard 概览
- ✅ 实时数据统计（用户、文章、记录）
- ✅ 用户增长趋势图（ECharts）
- ✅ 文章分类饼图
- ✅ 热门文章排行

### 2. 用户管理
- ✅ 用户列表（分页）
- ✅ 搜索功能（昵称、OpenID）
- ✅ 用户详细信息
- ✅ 注册和登录时间

### 3. 文章管理
- ✅ 文章列表（分页）
- ✅ 文章状态管理
- ✅ 阅读量和点赞统计
- ✅ 删除文章

## 🛠️ 技术栈

- **React 18** - UI 框架
- **TypeScript** - 类型安全
- **Vite** - 构建工具
- **Ant Design 5** - UI 组件库
- **ECharts** - 数据可视化
- **React Router** - 路由管理
- **Axios** - HTTP 客户端

## 🔧 配置说明

### API 代理

在 `vite.config.ts` 中配置了 API 代理：

```typescript
server: {
  port: 3000,
  proxy: {
    '/api': {
      target: 'http://localhost:8000',
      changeOrigin: true,
    },
  },
}
```

## 📊 数据展示

### Dashboard 数据

- 总用户数
- 今日新增用户
- 文章总数
- 薪资记录数
- 月经记录数
- 用户增长趋势（7天）
- 文章分类统计
- 热门文章 Top 5

### 图表类型

- 折线图：用户增长趋势
- 饼图：文章分类分布

## 🎨 样式定制

使用 Ant Design 的主题定制功能，在 `main.tsx` 中配置：

```typescript
<ConfigProvider locale={zhCN}>
  <App />
</ConfigProvider>
```

## 📝 开发说明

### 添加新页面

1. 在 `src/pages/` 创建新组件
2. 在 `src/App.tsx` 添加路由
3. 在 `MainLayout` 添加菜单项

### 添加新 API

在 `src/services/api.ts` 中添加 API 函数：

```typescript
export const getNewData = () => {
  return api.get('/endpoint')
}
```

## 🚀 部署

### 生产构建

```bash
npm run build
```

构建产物在 `dist/` 目录。

### 部署到 Nginx

```nginx
server {
  listen 80;
  server_name admin.yourdomain.com;
  
  root /path/to/dist;
  index index.html;
  
  location / {
    try_files $uri $uri/ /index.html;
  }
  
  location /api/ {
    proxy_pass http://localhost:8000;
    proxy_set_header Host $host;
  }
}
```

## 📈 性能优化

- ✅ 代码分割（Vite 自动）
- ✅ 懒加载路由
- ✅ 图片优化
- ✅ Gzip 压缩

## 🔐 安全

- ✅ JWT Token 认证
- ✅ XSS 防护
- ✅ CSRF 防护

---

**版本**: 1.0.0  
**作者**: Calculator Team  
**许可证**: MIT
