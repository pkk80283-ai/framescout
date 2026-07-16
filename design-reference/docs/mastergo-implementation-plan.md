# MasterGo 落地计划

> 基于 Flighty 球体参考录屏，在 MasterGo 中实现 FrameScout V2 视觉设计
> 目标：制作 Codify MCP 可读取的图层结构，最终转换为 React 代码

---

## 准备阶段

### 前置条件检查

| # | 检查项 | 状态 |
|---|--------|------|
| 1 | MasterGo 项目已创建 | ⬜ 待创建 |
| 2 | `design-reference/` 目录完整 | ✅ 已就绪 |
| 3 | `docs/visual-brief.md` 已确认 | ✅ 已创建 |
| 4 | `docs/motion-analysis.md` 已确认 | ✅ 已按实帧复核；未展示的交互继续标记待验证 |
| 5 | 关键帧已提取 | ✅ 6 张正式关键帧 + 12 帧联系表 |
| 6 | 原始录屏可访问 | ✅ `motion/source/flighty-globe-reference.mp4` |

### 准备工作

1. 在 MasterGo 中创建新项目 "FrameScout V2"
2. 设置画布尺寸为 **390 × 844**（iPhone 14 基准）
3. 准备从 `design-reference/docs/visual-brief.md` 导入色彩变量
4. 准备从 `design-reference/motion/keyframes/` 导入关键帧作为参考图层

### MasterGo 页面结构规划

```
FrameScout V2 (MasterGo Project)
├── 📄 00 Design System
│   ├── Colors
│   ├── Typography
│   ├── Spacing & Grid
│   ├── Components
│   └── Icons
├── 📄 01 Upload Page V2
├── 📄 02 AI Analysis Page V2
├── 📄 03 Globe Map Page V2 ⭐
├── 📄 04 Spot Detail Page V2
├── 📄 05 Motion Keyframes ⭐
└── 📄 06 Responsive Check
```

---

## 00｜Design System

### 00.1 色彩样式（Color Styles）

在 MasterGo 中创建以下 Color Styles：

**浅色场景**
| Style Name | 色值 | 用途 |
|------------|------|------|
| `light/bg-primary` | `#FFFFFF` | 页面背景 |
| `light/bg-secondary` | `#F5F5F7` | 次要背景 |
| `light/bg-tertiary` | `#EBEBED` | 三级背景 |
| `light/text-primary` | `#1A1A1E` | 主文字 |
| `light/text-secondary` | `#6E6E77` | 次要文字 |
| `light/text-tertiary` | `#AEAEB5` | 三级文字 |
| `light/border-light` | `#E5E5EA` | 浅边框 |
| `light/border-medium` | `#D1D1D6` | 中等边框 |
| `light/accent-blue` | `#0071E3` | 蓝色强调 |

**深色场景**
| Style Name | 色值 | 用途 |
|------------|------|------|
| `dark/bg-deep` | `#0A0A0F` | 深色页面背景 |
| `dark/bg-card` | `rgba(28,28,34,0.85)` | 卡片背景（毛玻璃） |
| `dark/bg-card-solid` | `#1C1C22` | 卡片背景（不透明） |
| `map/sheet-light` | `#F7F7F8` | 球体地图页固定浅色面板（关键帧已确认） |
| `map/text-on-light` | `#111114` | 地图浅色面板主文字 |
| `map/text-on-light-secondary` | `#74747C` | 地图浅色面板次要文字 |
| `dark/text-primary` | `#F5F5F7` | 主文字 |
| `dark/text-secondary` | `#98989E` | 次要文字 |
| `dark/text-tertiary` | `#636369` | 三级文字 |
| `dark/border-subtle` | `rgba(255,255,255,0.08)` | 微边框 |
| `dark/border-medium` | `rgba(255,255,255,0.12)` | 中等边框 |
| `dark/accent-blue` | `#2997FF` | 蓝色强调 |
| `dark/accent-blue-glow` | `rgba(41,151,255,0.3)` | 蓝色发光 |

### 00.2 文字样式（Text Styles）

| Style Name | 字号 | 行高 | 字重 | 用途 |
|------------|------|------|------|------|
| `display/large` | 32px | 1.2 (38.4px) | 600 | 页面大标题 |
| `headline` | 22px | 1.3 (28.6px) | 600 | 区块标题 |
| `title` | 17px | 1.4 (23.8px) | 500 | 卡片标题 |
| `body` | 15px | 1.6 (24px) | 400 | 正文 |
| `caption` | 13px | 1.5 (19.5px) | 400 | 说明文字 |
| `meta` | 11px | 1.4 (15.4px) | 500 | 元信息 |
| `tag` | 11px | 1.0 (11px) | 500 | 标签文字 |

### 00.3 间距与网格（Spacing & Grid）

- 基准网格：8px
- 页面水平 padding：16px (390px 基准)
- 卡片内 padding：16px
- 卡片圆角：20px (深色), 16px (浅色)
- 按钮圆角：12px
- 标签圆角：6px

### 00.4 基础组件（Components）

在 MasterGo 中创建为 Component（含 Variants）：

| 组件 | Variants | 说明 |
|------|----------|------|
| `Button / Primary` | default, hover, disabled | 蓝色主按钮 |
| `Button / Secondary` | default, hover | 次要按钮 |
| `Card / Light` | default | 浅色场景卡片 |
| `Card / Dark` | default | 深色毛玻璃卡片 |
| `MapSheet / Light` | default | 球体地图页接近全宽的固定浅色面板 |
| `ViewControl / Compact` | default, active | 右上地图/环境双按钮胶囊 |
| `Tag` | — | 灰色标签 |
| `BottomNav / Item` | active, inactive | 底部导航项 |
| `Input / Upload` | default, drag-over, has-files | 上传区域 |
| `ScoreRow` | — | 评分维度行 |
| `PhotoThumbnail` | 1:1, 4:3, 16:9, 3:2 | 照片缩略图 |

---

## 01｜上传页 V2

### 页面结构

```
Upload Page (Frame: 390×844, 浅色背景)
├── Status Bar (系统状态栏)
├── Header Area
│   ├── Title: "FrameScout" (text-display)
│   └── Subtitle: "上传样片，AI 为你找到最佳拍摄地" (text-caption)
├── Upload Zone
│   ├── Dashed Border Container
│   ├── Icon: 上传图标 (24×24)
│   ├── Text: "点击或拖拽上传 3-9 张样片" (text-body)
│   └── Hint: "支持 JPG / PNG / HEIC" (text-meta)
├── Preview Grid (when files selected)
│   ├── Thumbnail × N (1:1, 3 columns, gap 12px)
│   └── Delete icon (top-right of each thumbnail)
├── Photo Count Hint: "已选 5/9 张" (text-caption)
└── CTA Button: "开始智能踩点" (Button/Primary)
```

### 交互状态

| 状态 | 显示 |
|------|------|
| 默认 | 上传区虚线边框 `#D1D1D6` |
| 拖拽悬停 | 边框变蓝 `#0071E3`，背景 `#F5F7FB` |
| 已选文件 | 显示预览网格 + 数量提示 |
| 数量不足 | CTA 按钮 disabled 灰色 |
| 数量满足 | CTA 按钮亮蓝色 |

### 图层命名

```
UploadPage
├── Header
│   ├── AppTitle
│   └── Subtitle
├── UploadZone
│   ├── UploadBorder
│   ├── UploadIcon
│   └── UploadText
├── PhotoGrid
│   ├── Photo-01
│   ├── Photo-02
│   └── ...
├── CountHint
└── PrimaryCTA
```

---

## 02｜AI 分析页 V2

### 页面结构

```
Analysis Page (Frame: 390×844, 浅色背景 → 底部过渡)
├── Status Bar
├── Sample Strip (顶部样片缩略图行)
│   └── Thumbnail × N (40×40, 圆角 8px)
├── Analysis Status
│   ├── "AI 正在分析..." (text-headline)
│   └── 进度指示 (简洁的 dot-pulse 或文字变化)
├── Result Cards
│   ├── Card: Scene Types (场景类型标签组)
│   ├── Card: Background Elements (背景元素标签组)
│   ├── Card: Best Time (推荐时段)
│   └── Card: Color Palette (提取的色彩倾向)
├── Divider (分隔线)
└── CTA: "查看推荐地点 →" (text-headline 样式 + 箭头)
```

### 过渡到地图页

- 当前版本：静态页面切换
- V2 建议：CTA 点击后 0.3s dissolve 过渡（MasterGo 智能动画：淡入淡出）

### 图层命名

```
AnalysisPage
├── SampleStrip
│   ├── Sample-01 ~ Sample-09
├── StatusSection
│   ├── StatusTitle
│   └── StatusIndicator
├── SceneCard
│   ├── CardTitle
│   └── TagGroup
├── BackgroundCard
│   ├── CardTitle
│   └── TagGroup
├── TimeCard
│   ├── CardTitle
│   └── TimeChips
├── ColorCard
│   ├── CardTitle
│   └── ColorSwatches
├── Divider
└── MapCTA
```

---

## 03｜球体地图页 V2 ⭐

### 页面结构（三层）

```
Globe Map Page (Frame: 390×844, 深色背景 #0A0A0F)
│
├── Layer: Background (后景)
│   ├── DeepSpace (纯黑背景 #0A0A0F)
│   ├── Globe (球体渲染图)
│   │   ├── GlobeTexture (地表纹理)
│   │   └── AtmosphereGlow (边缘辉光)
│   └── Stars (稀疏低亮度星点；录屏已确认)
│
├── Layer: Midground (中景 — 绑定球体)
│   ├── SpotGroup (地点标注组)
│   │   ├── SpotNode-01 ~ SpotNode-25 (白色圆点)
│   │   ├── SpotLabel-01 ~ SpotLabel-25 (地点名称)
│   │   └── SelectedSpot (蓝色发光环 + 蓝色点)
│   └── RouteLine (路线连接线，蓝色)
│
├── Layer: Foreground (前景 — 屏幕空间固定)
│   ├── ViewControl (右上紧凑双按钮胶囊)
│   │   ├── MapModeButton
│   │   └── AtmosphereButton
│   ├── ForegroundCard (底部浅色固定信息面板)
│   │   ├── SheetTitle: "推荐地点" (text-headline + 下拉箭头)
│   │   ├── SearchField (固定搜索入口)
│   │   ├── CardImage (地点照片 64×48, 4:3)
│   │   ├── CardTitle (地点名称, text-title)
│   │   ├── CardMeta (区域 · 距离, text-caption)
│   │   ├── ScoreRow (评分明细)
│   │   └── PrimaryAction ("查看详情 →")
│   └── BottomNav (底部导航栏)
│       ├── NavItem-Home
│       ├── NavItem-Map (active)
│       └── NavItem-Route
```

### 球体地图的同名图层规范（Codify MCP 关键）

> 以下图层必须在所有关键帧中**保持完全相同的名称**，否则 Codify MCP 无法识别为同一元素的动画变化。

| 图层名 | 类型 | 行为 | 关键帧中变化 |
|--------|------|------|-------------|
| `Globe` | 球体容器 | 旋转（Y 轴） | 位置、旋转角度 |
| `GlobeTexture` | 球体纹理 | 跟随 Globe | 随父层移动 |
| `AtmosphereGlow` | 辉光效果 | 跟随 Globe | 随父层移动 |
| `SpotGroup` | 标注组容器 | 绑定球体 | 随球体旋转 |
| `SpotNode-*` | 单个标注点 | 绑定球体 | 位置、透明度 |
| `SpotLabel-*` | 标注文字 | 绑定球体 | 位置、透明度 |
| `SelectedSpot` | 选中态标记 | 绑定球体 | 位置、缩放、颜色 |
| `RouteLine` | 路线连接线 | 绑定球体 | 位置、路径 |
| `ForegroundCard` | 前景卡片 | **固定前景** | ⚠️ 不变 |
| `SearchField` | 面板内搜索 | **固定前景** | ⚠️ 不变 |
| `ViewControl` | 右上视图控件 | **固定前景** | ⚠️ 不变 |
| `CardImage` | 卡片照片 | **固定前景** | 内容切换（opacity） |
| `CardTitle` | 卡片标题 | **固定前景** | 内容切换（opacity） |
| `CardMeta` | 卡片元信息 | **固定前景** | 内容切换（opacity） |
| `PrimaryAction` | 主操作按钮 | **固定前景** | ⚠️ 不变 |
| `TopBar` | 顶部栏 | **固定前景** | ⚠️ 不变 |
| `BottomNav` | 底部导航 | **固定前景** | ⚠️ 不变 |

### 图层行为分类

| 分类 | 图层 | 说明 |
|------|------|------|
| **固定前景** | `ForegroundCard`, `CardImage`, `CardTitle`, `CardMeta`, `PrimaryAction`, `TopBar`, `BottomNav` | 绝不随球体移动，始终在固定屏幕位置 |
| **跟随球体移动** | `Globe`, `GlobeTexture`, `AtmosphereGlow`, `SpotGroup`, `SpotNode-*`, `SpotLabel-*`, `SelectedSpot` | 随球体旋转改变屏幕位置 |
| **仅改变透明度** | `SpotLabel-*`（背面时）, `CardTitle`（切换时）, `CardMeta`（切换时） | 内容不变，仅 opacity 变化 |
| **改变位置/缩放/旋转** | `Globe`（旋转）, `SelectedSpot`（位置+缩放）, `SpotNode-*`（位置） | 完整动画属性变化 |

---

## 04｜地点详情页 V2

### 页面结构

```
Spot Detail Page (Frame: 390×844, 深色背景)
├── Photo Gallery
│   ├── HeroPhoto (16:9, 全宽)
│   ├── Photo-02 ~ Photo-08 (2列瀑布流)
│   └── PhotoCount: "8 张照片" (text-meta)
├── Info Card (毛玻璃)
│   ├── SpotName: "断桥残雪" (text-headline)
│   ├── Location: "西湖区北山街" (text-caption)
│   ├── Distance: "距您 2.3km" (text-caption)
│   ├── Divider
│   ├── ScoreSection
│   │   ├── ScoreRow: 场景契合度
│   │   ├── ScoreRow: 背景元素
│   │   ├── ScoreRow: 距离便利
│   │   ├── ScoreRow: 交通便利
│   │   ├── ScoreRow: 热门程度
│   │   └── ScoreRow: 开放程度
│   ├── Divider
│   ├── Reason: "推荐理由" (text-caption)
│   └── ReasonText (text-body)
├── Action Buttons
│   ├── PrimaryButton: "前往这里"
│   └── SecondaryButton: "加入路线"
└── BottomNav
```

### 图层命名

```
SpotDetailPage
├── PhotoGallery
│   ├── HeroPhoto
│   └── Photo-01 ~ Photo-07
├── InfoCard
│   ├── SpotName
│   ├── LocationText
│   ├── DistanceText
│   ├── Divider-01
│   ├── ScoreRows
│   │   ├── Score-01-SceneMatch
│   │   ├── Score-02-Background
│   │   ├── Score-03-Distance
│   │   ├── Score-04-Transport
│   │   ├── Score-05-Popularity
│   │   └── Score-06-Openness
│   ├── Divider-02
│   ├── ReasonTitle
│   └── ReasonText
├── ActionButtons
│   ├── PrimaryAction
│   └── SecondaryAction
└── BottomNav
```

---

## 05｜地图动效关键帧

### 证据帧规划

在 MasterGo 页面 `05 Motion Keyframes` 中先创建 6 个**参考证据 Frame**。它们直接对应 `motion/keyframes/` 的正式截图，不把未出现的点击、选中或页面跳转混入参考序列。

| Frame | 时间 | 导入文件 | 画面状态 | 固定层检查 |
|-------|------|----------|----------|------------|
| 01 Australia / Pacific Open | 0.250 s | `01-australia-pacific-open.png` | 澳大利亚左下、北太平洋居中 | 面板、搜索、右上控件固定 |
| 02 North Pacific / Mid | 0.650 s | `02-north-pacific-centered.png` | 第一段横向移动中间状态 | 同上 |
| 03 North America / Visible | 1.045 s | `03-north-america-visible.png` | 北美进入右上，航线端点清楚 | 同上 |
| 04 Australia / Centered | 7.409 s | `04-australia-centered.png` | 澳大利亚居中，受光面清楚 | 同上 |
| 05 Pacific / Return | 8.205 s | `05-pacific-centered-return.png` | 回程北太平洋构图 | 同上 |
| 06 North America / Return | 9.000 s | `06-north-america-return.png` | 北美再次进入右上 | 同上 |

### 从证据帧建立的图层变化

| 图层 | 01–06 行为 | 证据状态 |
|------|------------|----------|
| `Globe` / `GlobeTexture` | 使用不同经度角度的静态球体图，模拟横向往返 | 已确认 |
| `AtmosphereGlow` | 跟随球体边缘与角度变化 | 已确认可见，精确色值待验证 |
| `SpotLabel-*` / `RouteLine` | 与球面构图一起移动 | 已确认 |
| `Stars` | 所有帧保留稀疏星点 | 星点已确认；独立静止层待验证 |
| `ForegroundCard` | 位置、尺寸、内容均不变 | 已确认 |
| `SearchField` | 始终在固定面板内 | 已确认 |
| `ViewControl` | 始终固定在右上 | 已确认 |

### 额外产品原型状态（待验证，不冒充参考帧）

以下状态可以为 FrameScout 单独创建在 `06 Product Motion Experiments` 页面，但参考录屏没有展示：

| 原型状态 | 设计假设 | 状态 |
|----------|----------|------|
| Spot / Selected | 白点变蓝并出现细环 | 待验证 |
| Card / Content Updated | 固定面板内内容 crossfade | 待验证 |
| Globe / Target Centered | 选择地点后自动定位 | 待验证 |
| Detail / Transition Start | 面板扩展或页面 dissolve/push | 待验证 |

### 关键帧连续性检查

| 检查项 | 01 | 02 | 03 | 04 | 05 | 06 |
|--------|----|----|----|----|----|----|
| Globe 同名 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| ForegroundCard 同名 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| ForegroundCard 位置固定 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| SearchField 位置固定 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| ViewControl 位置固定 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Card 内容一致 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

---

## MasterGo 智能动画设置

> 本节是 FrameScout 的实现建议。录屏只支持“球体横向往返、前景固定”的结论；触发、缓动和选中态参数继续待验证。

### 可用的智能动画类型

| 动画 | 应用于 | 触发 | 属性变化 |
|------|--------|------|----------|
| **旋转** | Globe, GlobeTexture, AtmosphereGlow | 滑动或自动 | rotation (Y) |
| **溶解** | CardTitle, CardMeta, CardImage | 选中地点 | opacity |
| **缩放** | SelectedSpot | 选中地点 | scale |
| **移动** | SpotNode-*, SpotLabel-* | 球体旋转 | x, y |
| **淡入淡出** | SpotLabel-* (背面) | 球体旋转 | opacity |
| **路径动画** | RouteLine | 路线规划 | vector path |

### 智能动画参数建议

| 动画 | Duration | Easing | Delay |
|------|----------|--------|-------|
| Globe 旋转（智能动画） | 800-1200ms | Ease In Out | 0ms |
| SelectedSpot 选中 | 250ms | Ease Out | 0ms |
| Card 内容切换 | 300ms | Ease Out | 150ms（等球体先开始旋转） |
| SpotNode 淡入淡出 | 400ms | Ease Out | 0ms |
| Page 过渡 | 350ms | Ease In Out | 0ms |

### 模拟限制

MasterGo 智能动画**不支持**：
- 真实的 3D 球体旋转（只能模拟平面旋转或切换不同的球体图片）
- 物理惯性衰减（只能预设固定时长动画）
- 实时光照变化
- 背面标注的自动法线检测

替代方案：
- 球体旋转 → 使用两张不同角度的球体渲染图 + 智能动画的"溶解"过渡
- 惯性 → 在动效说明中标注，实际由 Three.js 实现

---

## 响应式检查

### 三个断点检查清单

| 页面 | 340px | 390px（基准）| 430px |
|------|-------|-------------|-------|
| Upload Page | 检查网格 3 列 | ✅ 基准 | 检查间距 |
| Analysis Page | 检查卡片宽度 | ✅ 基准 | 检查留白 |
| Globe Map Page | 检查球体比例 | ✅ 基准 | 检查卡片宽度 |
| Spot Detail Page | 检查照片布局 | ✅ 基准 | 检查照片布局 |
| Route Page | 检查列表宽度 | ✅ 基准 | 检查列表宽度 |
| Bottom Nav | 检查间距 | ✅ 基准 | 检查间距 |

### 检查方法

1. 在 MasterGo 中为每个页面创建 340px 和 430px 的变体 Frame
2. 使用 Constraints 和 Auto Layout 实现自适应
3. 验证文字不截断、按钮可点击、照片不变形

---

## Codify MCP 操作顺序

### Phase 1: Design System 导入

```
1. 读取 design-reference/docs/visual-brief.md → 提取色彩变量
2. 在 MasterGo 中创建 Color Styles（浅色 9 个 + 深色 7 个）
3. 创建 Text Styles（7 个层级）
4. 创建基础组件（Button, Card, Tag, Input 等）
```

### Phase 2: 页面设计（静态）

```
5. 创建 Upload Page V2 → 首帧静态设计
6. 创建 Analysis Page V2 → 首帧静态设计
7. 创建 Globe Map Page V2 → 静态基准帧 (01 Globe / Idle)
8. 创建 Spot Detail Page V2 → 首帧静态设计
```

### Phase 3: 动效关键帧

```
9. 导入 6 张正式关键帧 → 创建证据 Frame 01-06
10. 按证据帧调整每帧的 Globe 角度、标签位置与固定前景
11. 确保同名图层在各帧中一致
12. 设置智能动画连接
```

### Phase 4: 响应式变体

```
13. 检查 340px / 430px 断点
14. 调整 Constraints
```

### Phase 5: 导出给 Codify MCP

```
15. 验证所有图层命名
16. 导出 MasterGo 项目链接
17. 通过 Codify MCP 转换为 React 代码
```

---

## 同名图层规范

### 为什么同名至关重要

Codify MCP 通过图层名称识别"同一元素在不同状态下的变化"。如果图层名称不一致：
- 智能动画无法正确连接
- Codify MCP 会将其识别为不同的元素
- 生成的 React 代码会包含重复组件而非动画过渡

### 全局同名图层清单

以下图层在所有页面和关键帧中必须保持同名：

| 图层名 | 出现位置 |
|--------|----------|
| `BottomNav` | 所有页面 |
| `NavItem-Home` | 所有页面 |
| `NavItem-Map` | 所有页面 |
| `NavItem-Route` | 所有页面 |
| `PrimaryAction` | 上传页 / 地图页 / 详情页 |

### 地图页专属同名图层

详见 [05｜地图动效关键帧](#05地图动效关键帧) 中的同名图层表。

---

## 最终验收清单

### 设计质量

| # | 检查项 | 通过标准 |
|---|--------|----------|
| D01 | 色彩一致性 | 所有页面使用 MasterGo Color Styles，无硬编码色值 |
| D02 | 字体层级 | 所有文字使用 Text Styles，字号/行高/字重一致 |
| D03 | 间距系统 | 所有间距为 4px 的倍数，以 8px 基准 |
| D04 | 浅色页一致性 | 上传页 + 分析页共享相同的白底/卡片/文字风格 |
| D05 | 深色页一致性 | 地图页与详情页共享深黑环境；地图页使用浅色固定面板，详情页使用深色毛玻璃卡片 |
| D06 | 双场景过渡 | 分析页 → 地图页过渡自然（dissolve 或 push） |
| D07 | 照片比例 | 所有照片使用标准比例（1:1, 4:3, 16:9, 3:2） |
| D08 | 无彩色标签 | 标签均为灰底，不出现红/绿/橙/紫色标签 |
| D09 | 蓝色克制 | 蓝色仅用于选中态、路线、按钮 |
| D10 | 阴影克制 | 无厚重阴影（透明度 < 0.1） |

### 动效设计

| # | 检查项 | 通过标准 |
|---|--------|----------|
| M01 | 同名图层 | 所有关键帧中的同名元素图层名一致 |
| M02 | 前景固定 | ForegroundCard 在所有帧中位置不变 |
| M03 | 球体横向状态 | Globe 在 01-06 中覆盖澳大利亚、北太平洋和北美视角 |
| M04 | 球面绑定 | 标签与路线跟随 Globe 状态变化 |
| M05 | 证据边界 | 选中态、自动定位和详情转场仅放在实验页并标注待验证 |
| M06 | 智能动画连接 | 证据帧 01→02→03 与 04→05→06 分别建立横向过渡 |

### 工程就绪

| # | 检查项 | 通过标准 |
|---|--------|----------|
| E01 | Codify 可读 | 所有图层使用英文命名，无特殊字符 |
| E02 | 组件化 | 重复元素使用 MasterGo Component |
| E03 | 响应式 | 340/390/430 三断点通过 |
| E04 | 无遗漏 | 5 个页面 + 6 个证据关键帧全部完成；实验状态单独管理 |
| E05 | 颜色变量 | 所有颜色通过 Color Styles 引用 |

---

## 版本记录

| 日期 | 版本 | 变更 |
|------|------|------|
| 2026-07-12 | v0.1 | 初始 MasterGo 落地计划 |
| 2026-07-13 | v0.2 | 依据 6 张正式关键帧重建证据帧计划；确认星点、浅色固定面板、搜索和右上控件，并隔离待验证的产品实验状态 |
