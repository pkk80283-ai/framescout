# FrameScout · 技术笔记

## 技术栈

| 层 | 技术 | 说明 |
|----|------|------|
| 前端框架 | React 18 + TypeScript | SPA，5 个页面 |
| 构建工具 | Vite 5 | 极速 HMR |
| 样式 | Tailwind CSS 3 | 原子化，自定义设计令牌 |
| 地图 | 高德地图 JS API 2.0 | 无 Key 时降级为 mock 卡片布局 |
| 后端 | Node.js + Express + TypeScript | REST API |
| AI | OpenAI Vision API (GPT-4o) | 无 Key 时返回 mock 分析结果 |
| 数据 | 本地 `hangzhouSpots.ts` | 25 个杭州真实地点 |
| 部署 | Vercel (前端) + Railway (后端) | Demo 阶段 |

## 高德地图接入方式

### 获取 Key
1. 注册[高德开放平台](https://lbs.amap.com/)
2. 创建应用 → 添加 Key → 选择「JS API」平台
3. 将 Key 填入 `apps/web/.env` 的 `VITE_AMAP_KEY`

### 加载方式
```html
<!-- public/index.html -->
<script src="https://webapi.amap.com/v=2.0&key=YOUR_KEY"></script>
```

### 降级策略
```ts
// 如果 window.AMap 不存在，渲染 mock 地图卡片布局
const hasAMap = typeof window !== 'undefined' && 'AMap' in window;
if (!hasAMap) {
  return <MockMapView spots={spots} />;
}
```

### Mock 地图卡片布局
- 使用 CSS Grid 模拟地图上的点位分布
- 卡片大小绑定推荐指数
- 悬停效果模拟 Marker hover
- 保留地图页面的信息架构，只是渲染方式降级

## AI 分析接口设计

### POST /api/analyze
```
Request:
- Content-Type: multipart/form-data
- Body: images (3-9 files, max 10MB each)

Response:
{
  "success": true,
  "analysis": {
    "sceneTypes": ["城市街景", "自然园林"],
    "backgroundElements": ["白墙", "绿植", "水面"],
    "spatialStructure": {
      "depth": "中等纵深感",
      "layering": "前景绿植 + 中景建筑 + 远景天空",
      "lighting": "柔和的侧光"
    },
    "poiKeywords": ["白墙", "园林", "湖边", "古典建筑", "竹林"],
    "styleNotes": "日系清新风，低饱和度"
  }
}
```

### Mock 降级
```ts
// 无 OPENAI_API_KEY 时返回预设分析结果
const MOCK_ANALYSIS = {
  sceneTypes: ["城市园林", "水景"],
  backgroundElements: ["白墙黛瓦", "垂柳", "水面倒影", "石板路"],
  spatialStructure: {
    depth: "中等纵深感",
    layering: "前景垂柳 + 中景水面 + 远景建筑",
    lighting: "柔和的自然光，建议清晨或黄昏拍摄"
  },
  poiKeywords: ["西湖", "园林", "白墙", "垂柳", "水景", "古建筑"],
  styleNotes: "新中式风格，清冷色调，画面干净"
};
```

## 推荐算法

### 评分公式
```
finalScore = Σ(维度得分 × 权重) × 100

维度：
1. 场景契合度 (0.35) — AI 分析的 sceneTypes 与地点 sceneTypes 的匹配度
2. 背景元素匹配 (0.25) — backgroundElements 交集 / 并集
3. 距离便利度 (0.15) — 基于用户位置的距离归一化得分
4. 交通便利度 (0.10) — 地点自身 transportScore
5. 热门程度 (0.05) — 地点 popularity / 100
6. 开放程度 (0.05) — 地点 openness / 100
7. 拍摄时间匹配 (0.05) — 当前时间是否在 bestTime 范围内
```

### Marker 大小映射
| finalScore | 级别 | 图标大小 |
|-----------|------|---------|
| 90-100 | 大点 | 48px |
| 75-89 | 中点 | 36px |
| 60-74 | 小点 | 28px |
| < 60 | 不展示 | — |

## 路线规划接口设计

### GET /api/route
```
Query params:
- origin: lng,lat
- destination: lng,lat
- mode: walking | transit | driving

Response:
{
  "success": true,
  "routes": [{
    "mode": "transit",
    "duration": 1800,      // 秒
    "distance": 5200,      // 米
    "steps": [
      { "instruction": "步行至地铁站", "duration": 300 },
      { "instruction": "乘坐地铁1号线", "duration": 900 }
    ],
    "cost": 4              // 元
  }]
}
```

### 多点路线规划
```
POST /api/route/multi
Body: { spots: [{lng, lat, name}], startLng, startLat, duration: 7200 }

Response:
{
  "route": [...ordered spots],
  "totalDuration": 6800,
  "totalDistance": 12000,
  "segments": [{from, to, mode, duration}]
}
```
