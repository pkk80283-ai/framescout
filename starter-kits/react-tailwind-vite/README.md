# React + Tailwind + Vite 前端模板

React + TypeScript + Tailwind CSS + Vite 的基础前端模板，适合快速启动一个 Demo 项目。

---

## 适用场景

- 需要快速搭建前端界面的 Demo
- AI 工具的 Web UI
- 作品集 / Landing Page
- 数据展示面板

---

## 技术栈

| 技术 | 用途 |
|------|------|
| React 18+ | UI 框架 |
| TypeScript | 类型安全 |
| Tailwind CSS 3+ | 原子化样式 |
| Vite | 构建工具 |
| React Router | 页面路由（可选） |
| Lucide React | 图标库（推荐） |

---

## 项目初始化

```bash
npm create vite@latest . -- --template react-ts
npm install
npm install -D tailwindcss @tailwindcss/vite
```

> 具体步骤见 [setup-notes.md](setup-notes.md)

---

## 使用方式

每次新 Demo：
```bash
# 复制模板文件夹
cp -r starter-kits/react-tailwind-vite/ demos/2026-07-xxx/

# 进入项目
cd demos/2026-07-xxx/

# 初始化 Vite 项目
npm create vite@latest . -- --template react-ts

# 安装依赖
npm install
```

---

## 文件结构建议

```
src/
├── App.tsx              # 根组件 + 路由
├── main.tsx             # 入口
├── index.css            # Tailwind + 自定义样式
├── components/          # 可复用组件
│   ├── Layout.tsx
│   ├── Header.tsx
│   └── Footer.tsx
├── pages/               # 页面组件
│   ├── HomePage.tsx
│   └── ResultPage.tsx
├── hooks/               # 自定义 Hook
│   └── useApi.ts
├── lib/                 # 工具函数
│   └── api.ts
└── types/               # 类型定义
    └── index.ts
```

---

## 关键原则

1. **先跑起来，再美化**：第一版只用 Tailwind 默认样式，功能通了再调细节
2. **组件从页面拆**：先写完整页面，发现重复再拆组件，不要提前抽象
3. **假数据先行**：先用硬编码假数据把 UI 跑通，再接真实 API
4. **中文排版优先**：参考 [chinese-typography.md](chinese-typography.md)
