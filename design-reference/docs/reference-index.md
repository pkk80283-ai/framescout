# 参考索引

> 所有设计参考素材的统一登记表
> 每个参考素材在此登记后，才能在分析文档中引用

---

## 登记规则

1. 每个参考素材占一条记录
2. 原始文件放在 `_inbox/`，不得修改或移动
3. 分析副本和提取物放在对应的子目录
4. "分析状态" 如实填写，不确定的标注"待验证"
5. 新增参考时，在表格顶部追加新行

---

## 参考素材清单

### 录屏参考

| ID | 参考名称 | 原始路径 | 来源 | 文件大小 | 分析状态 |
|----|----------|----------|------|----------|----------|
| REF-001 | Flighty Globe Interaction | `_inbox/flighty-globe-reference.mp4` | Mobbin / Flighty iOS | 9,932,492 bytes | ✅ 已完成技术探测、12 帧观察与 6 帧正式分析 |

### 关键帧文件

| ID | 关联参考 | 文件路径 | 状态 |
|----|----------|----------|------|
| KF-01 | REF-001 | `motion/keyframes/01-australia-pacific-open.png` | ✅ 0.250 s |
| KF-02 | REF-001 | `motion/keyframes/02-north-pacific-centered.png` | ✅ 0.650 s |
| KF-03 | REF-001 | `motion/keyframes/03-north-america-visible.png` | ✅ 1.045 s |
| KF-04 | REF-001 | `motion/keyframes/04-australia-centered.png` | ✅ 7.409 s |
| KF-05 | REF-001 | `motion/keyframes/05-pacific-centered-return.png` | ✅ 8.205 s |
| KF-06 | REF-001 | `motion/keyframes/06-north-america-return.png` | ✅ 9.000 s |

---

## REF-001: Flighty Globe Interaction

### 基本信息

| 属性 | 值 |
|------|-----|
| 参考名称 | Flighty Globe Interaction |
| 原始文件 | `_inbox/flighty-globe-reference.mp4` |
| 副本文件 | `motion/source/flighty-globe-reference.mp4` |
| 来源 | Mobbin |
| 原始产品 | Flighty iOS（航班追踪 App） |
| 产品类别 | Travel / Utility |
| 设计风格 | 深色太空 + 3D 球体 + 极简卡片 |
| 技术参数 | `motion/notes/video-metadata.md` |
| 联系表 | `motion/notes/contact-sheet.png`（12 帧） |
| 选帧说明 | `motion/notes/frame-selection-notes.md` |

### 主要借鉴点

| # | 借鉴内容 | 用于 FrameScout |
|---|----------|-----------------|
| 1 | 三层空间结构（背景球体 + 中景标注 + 前景卡片）| 球体地图页 |
| 2 | 球体沿经度方向横向往返 | 地点浏览的空间主轴；触发与惯性待原型验证 |
| 3 | 地理标签与路线绑定球面构图 | 地点标记和摄影路线层 |
| 4 | 稀疏星点 + 深黑背景 | 地图页沉浸感 |
| 5 | 蓝白大气边缘与单侧受光 | 球体质感 |
| 6 | 接近全宽的白色固定前景面板 | 地点信息展示与暗色场景对比 |
| 7 | 面板内固定搜索入口 | 地点搜索与筛选 |
| 8 | 右上紧凑双按钮胶囊 | 视图/天气类辅助控件 |
| 9 | 球体直径大于视口宽度 | 强化沉浸与裁切感 |
| 10 | 运动球面 + 固定前景 | 保持信息可读性 |

### 不借鉴的部分

| # | 内容 | 原因 |
|---|------|------|
| 1 | 航班路线弧线 | 摄影路线是地面路径 |
| 2 | 机场 IATA 代码标注 | 使用中文地名 |
| 3 | Flighty 品牌色组合 | 品牌版权 |
| 4 | Flighty 字体 | 可能为授权字体 |
| 5 | 航班状态颜色编码 | 不适用于摄影场景 |
| 6 | 航班信息卡片布局 | 信息架构不同 |
| 7 | App 图标和品牌标识 | 完整版权 |

### 对应关键帧

| 关键帧 | 文件名 | 状态 |
|--------|--------|------|
| KF-01 | `01-australia-pacific-open.png` | ✅ 已提取 |
| KF-02 | `02-north-pacific-centered.png` | ✅ 已提取 |
| KF-03 | `03-north-america-visible.png` | ✅ 已提取 |
| KF-04 | `04-australia-centered.png` | ✅ 已提取 |
| KF-05 | `05-pacific-centered-return.png` | ✅ 已提取 |
| KF-06 | `06-north-america-return.png` | ✅ 已提取 |

### 将用于的产品页面

| 页面 | 使用程度 |
|------|----------|
| 上传页 `/` | 间接参考（深色/浅色过渡） |
| AI 分析页 `/analysis` | 不直接使用 |
| 球体地图页 `/map` | ⭐ 核心参考页面 |
| 地点详情页 `/spot/:id` | 中等参考（卡片风格） |
| 路线规划页 `/route` | 轻度参考（空间层次） |

### 分析文档

| 文档 | 状态 |
|------|------|
| `docs/motion-analysis.md` | ✅ 已按 12 帧观察与 6 帧关键帧复核 |
| `docs/visual-brief.md` | ✅ 已按实帧校准球体地图页视觉规则 |
| `docs/mastergo-implementation-plan.md` | ✅ 已建立 6 帧证据计划，并隔离待验证实验状态 |

### 尚待确认的问题

1. 球体运动由手势、自动播放还是其他状态触发
2. 球体是否支持俯仰（X 轴）或缩放
3. 惯性、缓动曲线和精确旋转角度
4. 地点点阵、选中态和背面淡出的实际样式
5. 球体纹理与大气辉光的精确色值
6. 前景面板内容切换的具体动画
7. 页面进入、退出或详情跳转动画
8. 星点是否属于独立静止图层
9. 完整手势集（单击、双击、长按、双指）

已明确确认：录屏时长为 9.279167 s；有星点、搜索框和右上固定控件；场景是 `My Flights` 航班视图；片段没有展示完整交互流程。

---

## 设计文档索引

| 文档 | 路径 | 用途 | 提供给 |
|------|------|------|--------|
| 视觉规范 | `docs/visual-brief.md` | 完整的色彩、排版、间距、组件、页面视觉规则 | Codex, Claude Code, Codify MCP |
| 动效分析 | `docs/motion-analysis.md` | 录屏交互分析、层级结构、缓动参数 | Codex, Claude Code, Codify MCP |
| MasterGo 计划 | `docs/mastergo-implementation-plan.md` | 实现步骤、关键帧、图层命名、验收清单 | Codify MCP（主要）, Claude Code |
| 参考索引 | `docs/reference-index.md` | 本文件，所有参考素材登记 | Codex, Claude Code |
| README | `../README.md` | 目录说明、使用规范 | 所有协作者 |

---

## 分析状态图例

| 符号 | 含义 |
|------|------|
| ✅ | 已完成 |
| 🔶 | 框架已完成，等待数据/工具 |
| ❌ | 未开始或不可用 |
| ⬜ | 计划中，尚未创建 |

---

## 快速查询

### 按产品页面查询参考

| 产品页面 | 主要参考 | 次要参考 |
|----------|----------|----------|
| 上传页 | —（原创设计）| 编辑设计感参考（Apple Newsroom） |
| AI 分析页 | —（原创设计）| — |
| 球体地图页 | REF-001 ⭐ | — |
| 地点详情页 | REF-001（卡片风格）| Unsplash 图片展示 |
| 路线规划页 | REF-001（空间层次）| — |

### 按参考类型查询

| 类型 | 数量 | 文件 |
|------|------|------|
| 录屏 | 1 | `flighty-globe-reference.mp4` |
| 截图 | 0 | — |
| 网页存档 | 0 | — |
| 设计文件 | 0 | — |

---

## 版本记录

| 日期 | 版本 | 变更 |
|------|------|------|
| 2026-07-12 | v0.1 | 初始索引，登记 REF-001 |
| 2026-07-13 | v0.2 | 登记技术参数、联系表和 6 张正式关键帧；依据实帧更新借鉴点与待验证项 |
