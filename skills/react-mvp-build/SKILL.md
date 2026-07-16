# Skill: react-mvp-build

快速搭建 React MVP 前端项目，从零到可部署。

---

## 什么时候使用

- 准备开始写前端代码
- 已经从 prd-to-tasks 拿到了开发任务清单
- 需要一个可以部署的前端项目
- 需要快速出 MVP，不在意代码完美

## 输入

用户提供：
- PRD 或开发任务清单
- 技术栈（默认 React + Tailwind + Vite）
- （可选）设计稿或参考网站

## 步骤

### 第 1 步：建项目
- 从 `starter-kits/react-tailwind-vite/` 复制模板
- 或用 `npm create vite@latest` 初始化
- 安装依赖：`npm install`
- 安装 Tailwind：`npm install -D tailwindcss @tailwindcss/vite`
- 配置 `vite.config.ts` 和 `index.css`
- 确认 `npm run dev` 能跑起来

### 第 2 步：建页面 + 路由
- 安装 React Router：`npm install react-router-dom`
- 创建页面组件文件（空壳，返回 `<div>页面名</div>`）
- 配置路由
- 确认所有页面可以导航

### 第 3 步：拆组件
- 从页面中识别可复用 UI 块
- 创建组件文件（先写在一起，发现重复再拆）
- 每个组件先用硬编码数据渲染
- 确认组件渲染正确

### 第 4 步：加假数据
- 创建 `src/lib/mockData.ts`
- 所有页面使用假数据渲染
- 确认 UI 在各种数据量下都正常（1 条、多条、0 条）

### 第 5 步：加交互
- 表单输入、按钮点击、页面跳转
- 状态管理（本地 useState，不要过早引入状态库）
- 加载状态、错误状态
- 确认核心用户流程可以走通

### 第 6 步：加 AI/API（如果有）
- 创建 API 调用函数
- 处理加载、成功、失败状态
- Error boundary 或 try-catch 兜底

### 第 7 步：部署
- `npm run build` 确认能构建成功
- 部署到 Vercel / Netlify
- 确认线上 URL 可访问

### 第 8 步：检查响应式
- 桌面端（1440px）
- 笔记本（1024px）
- 平板（768px）
- 手机（375px）
- 确认没有横向滚动条

## 输出

- 一个可运行、可部署的前端项目
- 核心用户流程可以走通
- 每个代码文件有基本注释（组件用途、props 说明）

## 质量检查

- [ ] `npm run build` 无报错
- [ ] 核心用户流程可走通
- [ ] 有加载和错误状态
- [ ] 手机端可用
- [ ] 线上 URL 可访问
- [ ] 无 console 报错（或只有已知的 warning）

## 关键原则

1. **先跑起来，再优化**：第一版可以丑，但不能跑不起来
2. **硬编码先行**：先用假数据把 UI 跑通，再接 API
3. **不要过早拆分**：发现重复拆组件，不要提前抽象
4. **Tailwind 直接用**：不要同时写 CSS 文件和 Tailwind，选一个
5. **保持简单**：不要引入状态管理库，不要 build 时做太多优化配置

## Claude Code 使用方式

```
/react-mvp-build

项目需求：
{粘贴开发任务清单或描述}

请从第 1 步开始。
```

或者分步执行：

```
帮我初始化一个 React + Tailwind + Vite 项目
```

```
帮我根据这个页面清单创建路由和页面骨架
```
