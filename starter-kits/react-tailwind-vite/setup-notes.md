# React + Tailwind + Vite 项目搭建笔记

## 初始化项目

```bash
# 1. 创建 Vite + React + TypeScript 项目
npm create vite@latest . -- --template react-ts

# 2. 安装依赖
npm install

# 3. 安装 Tailwind CSS
npm install -D tailwindcss @tailwindcss/vite

# 4. 安装常用库（按需选择）
npm install react-router-dom   # 路由
npm install lucide-react       # 图标
npm install axios              # HTTP 请求
```

## 配置 Tailwind

在 `vite.config.ts` 中配置：

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

在 `src/index.css` 中：

```css
@import "tailwindcss";
```

## 本地运行

```bash
npm run dev
# 默认 http://localhost:5173
```

## 构建

```bash
npm run build
# 输出到 dist/
```

## 部署

### Vercel（推荐）

```bash
# 安装 Vercel CLI
npm i -g vercel

# 部署
vercel
```

Vercel 会自动检测 Vite 项目，无需额外配置。

### Netlify

1. 将项目推送到 GitHub
2. 在 Netlify 中连接仓库
3. Build command: `npm run build`
4. Publish directory: `dist`

### 静态文件服务器

```bash
# 本地预览构建产物
npm run preview
```

## 常用命令速查

```bash
npm run dev       # 启动开发服务器
npm run build     # 生产构建
npm run preview   # 预览生产构建
npm run lint      # 运行 ESLint（如果配置了）
```

## 环境变量

创建 `.env` 文件：

```
VITE_API_BASE_URL=https://api.example.com
VITE_AI_API_KEY=your_key_here
```

在代码中使用：

```ts
const apiUrl = import.meta.env.VITE_API_BASE_URL
```

> 注意：所有 Vite 环境变量必须以 `VITE_` 开头才能在客户端代码中访问。
> 不要把真正的 API Key 放在前端代码中，敏感 Key 应通过后端代理。

## 常见问题

### Tailwind 样式不生效
确认 `vite.config.ts` 中已添加 `tailwindcss()` 插件，且 `src/index.css` 中有 `@import "tailwindcss";`。

### 端口被占用
```bash
npm run dev -- --port 3000
```

### 构建报错
```bash
# 清除缓存重试
rm -rf node_modules dist
npm install
npm run build
```
