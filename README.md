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

# Netlify Functions（千问视觉 API Key，仅保存在本地）
cp apps/api/.env.example .env.local
```

将 `.env.local` 中的 `DASHSCOPE_API_KEY` 替换为真实服务端密钥。该文件已被 Git 忽略，不能提交到仓库。未配置时页面只显示分析失败，不会生成模拟识别结果。

### 3. 启动

```bash
npm run netlify:dev
```

这会构建前端并在 http://localhost:8888 启动同源 Netlify Dev，加载 React 页面、千问图片分析 Function 和现有 Express API。

### 4. 演示流程

1. 打开 http://localhost:8888
2. 上传 1 张 JPG、PNG 或 WEBP 样片
3. 点击「开始 AI 场景分析」→ 看到千问返回的真实画面标签
4. 点击「查看 Globe 推荐」→ 看到杭州地点的推荐指数和地图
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
│   │   │   ├── services/     # 千问 Function 调用与地点推荐
│   │   │   ├── utils/        # 推荐算法、距离计算
│   │   │   └── types/        # TypeScript 类型
│   │   └── ...
│   └── api/                  # Netlify Functions + Express API
│       ├── netlify/functions # 千问图片分析与 Express 入口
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
- 千问 `qwen3-vl-flash` 真实图片识别（浏览器压缩后由 Netlify Function 服务端调用）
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
- AI 场景分析：通过已配置的千问视觉服务读取图片，不提供假识别 fallback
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
| AI | 千问 qwen3-vl-flash（DashScope OpenAI 兼容接口） |
| 数据 | 本地 `hangzhouSpots.ts`（25 个杭州真实地点） |

---

## 环境变量

### 前端 (`apps/web/.env`)
```env
VITE_AMAP_KEY=           # 高德地图 JS API Key（可选）
VITE_API_BASE_URL=       # 可选；留空时使用当前站点同源 /api
```

### 服务端（本地 `.env.local` / Netlify 环境变量）
```env
DASHSCOPE_API_KEY=       # 千问 API Key（必填，只能配置在服务端）
DASHSCOPE_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
DASHSCOPE_MODEL=qwen3-vl-flash
OPENAI_API_KEY=          # 旧 Express 分析接口兼容配置，当前上传流程不使用
OPENAI_PROXY_URL=        # 旧接口可选代理
ANALYSIS_DEMO_MODE=false # 旧接口演示开关，生产保持 false
AMAP_WEB_KEY=            # 高德地图 Web API Key（可选）
PORT=3001
NODE_ENV=production      # Netlify 可选
```

### 生产部署

仓库根目录的 `netlify.toml` 会同时构建 React 前端和 Express Netlify Function。生产环境只需在现有 Netlify 站点配置服务端变量：

```env
DASHSCOPE_API_KEY=你的服务端密钥
DASHSCOPE_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
DASHSCOPE_MODEL=qwen3-vl-flash
NODE_ENV=production
```

浏览器通过同源 `/.netlify/functions/analyze-image` 请求千问识别；`/api/*` 和 `/health` 由 Netlify rewrite 转入 Express Function。禁止给千问密钥添加 `VITE_` 前缀，`DASHSCOPE_API_KEY` 只能存在于 Netlify Functions 服务端环境。

---

## 推荐算法

```
finalScore = Σ(维度得分 × 权重) × 100

1. 场景契合度 (20%) — sceneTypes 相似度
2. 九类视觉标签匹配 (20%) — 背景、建筑、地形、植被、光线、色调、风格等
3. 地点关键词匹配 (15%) — 千问标签与地点描述
4. 距离便利度 (15%) — Haversine 距离归一化
5. 空间结构匹配 (10%) — spatialFeatures 相似度
6. 交通、热度、开放度和时间 (20%)
```

---

## 下一步

- [ ] 配置高德 Key，启用真实地图渲染和交互
- [ ] 接入高德 POI 搜索，动态扩展地点库
- [ ] 接入高德路线规划 API（步行/公交/驾车真实路径）
- [ ] 用户位置定位（浏览器 Geolocation API）
- [ ] 地点收藏 + 历史踩点记录（localStorage）
- [ ] 移动端适配优化
- [ ] 部署到现有 Netlify 站点
