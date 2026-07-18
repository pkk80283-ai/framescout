# FrameScout · AI 摄影踩点地图

> 上传样片 → AI 分析场景特征 → 杭州地图推荐拍摄地点 → 一键规划踩点路线

---

## 快速开始

### 1. 安装依赖

```bash
# 根目录
npm install

# 前端 + 后端
npm run install:all
```

### 2. 配置环境变量

```bash
# 前端（可选：高德地图 JS API Key）
cp apps/web/.env.example apps/web/.env

# 后端（OpenAI API Key + 可选的高德 Web API Key）
cp apps/api/.env.example apps/api/.env
```

图片分析必须在 API 服务端配置 `OPENAI_API_KEY`。未配置时接口明确返回 503，不会返回 Mock 分析。

### 3. 启动

```bash
npm run dev
```

这会同时启动：
- 前端：http://localhost:5173
- 后端：http://localhost:3001

### 4. 演示流程

1. 打开 http://localhost:5173
2. 上传 1-9 张 JPG、PNG 或 WEBP 样片
3. 点击「开始智能踩点」→ 看到 AI 分析结果
4. 点击「查看推荐地点」→ 看到杭州 25 个地点的推荐列表和地图
5. 点击任意地点 → 看到详情（评分、推荐理由、照片墙）
6. 点击「前往这里」→ 看到步行/公交/驾车方案
7. 在路线页可以多选地点，生成 2 小时踩点路线

---

## 项目结构

```
framescour/
├── docs/
│   ├── PRD.md                # 产品需求文档
│   ├── MVP_SCOPE.md          # MVP 范围定义
│   └── TECH_NOTES.md         # 技术笔记
├── apps/
│   ├── web/                  # React 前端
│   │   ├── src/
│   │   │   ├── app/          # App 入口
│   │   │   ├── pages/        # 5 个页面
│   │   │   ├── components/   # UI 组件
│   │   │   ├── data/         # 杭州 25 个地点数据
│   │   │   ├── services/     # API 调用 + mock
│   │   │   ├── utils/        # 推荐算法、距离计算
│   │   │   └── types/        # TypeScript 类型
│   │   └── ...
│   └── api/                  # Express 后端
│       ├── src/
│       │   ├── routes/       # analyze, poi, route
│       │   └── services/     # OpenAI Vision, 高德 API
│       └── ...
├── public-assets/            # 静态资源（地点照片、样片）
└── package.json              # Monorepo 根配置
```

---

## 功能状态

### ✅ 真实功能
- 完整 5 页面流程（Upload → Analysis → Map → Detail → Route）
- 杭州 25 个真实地点数据（名称、坐标、描述、评分均真实）
- 6 维度推荐评分算法（场景契合度 35% + 背景元素 25% + 距离 15% + 交通 10% + 热门 5% + 开放度 5% + 时间 5%）
- 推荐指数 → Marker 大小映射（90+ 大点 / 75+ 中点 / 60+ 小点）
- 地点悬停卡片（照片 + 评分 + 距离）
- 地点详情页（照片墙、评分详情、推荐理由）
- 单点路线方案（步行/公交/驾车，距离和时长）
- 多点 2 小时踩点路线（最多选 5 个地点）
- 响应式设计 + 底部导航栏
- 完整 TypeScript 类型系统

### 🔶 本地数据与可选服务
- AI 场景分析：始终通过已配置的 OpenAI Vision 服务真实读取全部图片
- 地图渲染：使用 CSS 卡片布局模拟地图点位分布（配置 `VITE_AMAP_KEY` 后显示真实高德地图）
- 高德 POI 搜索：使用本地 `hangzhouSpots.ts` 数据评分推荐
- 路线规划：基于 Haversine 距离公式估算

---

## 技术栈

| 层 | 技术 |
|----|------|
| 前端 | React 18 + TypeScript + Vite 5 + Tailwind CSS 3 |
| 后端 | Node.js + Express + TypeScript |
| 地图 | 高德地图 JS API 2.0（可选） |
| AI | OpenAI GPT-4o Vision API（可选） |
| 数据 | 本地 `hangzhouSpots.ts`（25 个杭州真实地点） |

---

## 环境变量

### 前端 (`apps/web/.env`)
```env
VITE_AMAP_KEY=           # 高德地图 JS API Key（可选）
VITE_API_BASE_URL=http://localhost:3001
```

### 后端 (`apps/api/.env`)
```env
OPENAI_API_KEY=          # OpenAI API Key（必填，只能配置在后端）
AMAP_WEB_KEY=            # 高德地图 Web API Key（可选）
PORT=3001
ALLOWED_ORIGINS=http://localhost:5173,https://papaya-jelly-6bedfe.netlify.app
```

### 生产部署

仓库根目录的 `render.yaml` 用于部署独立 API，`netlify.toml` 用于构建 Web。API 部署完成后，在 Netlify 的生产环境变量中配置：

```env
VITE_API_BASE_URL=https://你的-api-域名
```

该变量在 Vite 构建时写入前端，所以修改后必须重新触发 Netlify 生产构建。`OPENAI_API_KEY` 只配置在 API 平台，不能使用 `VITE_` 前缀。

---

## 推荐算法

```
finalScore = Σ(维度得分 × 权重) × 100

1. 场景契合度 (35%) — sceneTypes Jaccard 相似度
2. 背景元素匹配 (25%) — backgroundElements Jaccard 相似度
3. 距离便利度 (15%) — Haversine 距离归一化
4. 交通便利度 (10%) — 地点 transportScore
5. 热门程度 (5%) — 地点 popularity
6. 开放程度 (5%) — 地点 openness
7. 拍摄时间匹配 (5%) — 当前时间 vs bestTime
```

---

## 下一步

- [ ] 配置高德 Key，启用真实地图渲染和交互
- [ ] 配置 OpenAI Key，启用真实 AI 场景分析
- [ ] 接入高德 POI 搜索，动态扩展地点库
- [ ] 接入高德路线规划 API（步行/公交/驾车真实路径）
- [ ] 用户位置定位（浏览器 Geolocation API）
- [ ] 地点收藏 + 历史踩点记录（localStorage）
- [ ] 移动端适配优化
- [ ] 部署到 Vercel + Railway
