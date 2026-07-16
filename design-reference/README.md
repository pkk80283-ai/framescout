# design-reference

FrameScout 摄影地点推荐 App 的设计参考资料库。本目录不包含运行时代码，不应被打包进生产应用。

---

## 目录结构

```
design-reference/
├── _inbox/                  # 原始参考素材（只读，不要修改）
│   └── flighty-globe-reference.mp4
│
├── visual/                  # 视觉规范参考
│   ├── overall/             # 整体视觉方向、情绪板
│   ├── typography/          # 字体层级、排版参考
│   ├── layout/              # 页面布局、网格系统
│   └── color/               # 色板、色彩变量
│
├── motion/                  # 动效分析
│   ├── source/              # 原始录屏副本（只读）
│   │   └── flighty-globe-reference.mp4
│   ├── keyframes/           # 6 张正式关键帧（设备视口裁切）
│   └── notes/               # 技术参数、12 帧联系表与选帧说明
│
├── docs/                    # 分析文档（供 Codex、Claude Code、Codify MCP 使用）
│   ├── visual-brief.md
│   ├── motion-analysis.md
│   ├── mastergo-implementation-plan.md
│   └── reference-index.md
│
└── README.md                # 本文件
```

---

## 各目录用途

| 目录 | 用途 | 修改权限 |
|------|------|----------|
| `_inbox/` | 存放原始下载的参考录屏、截图、网页存档。**只读**。 | ❌ 禁止修改 |
| `visual/` | 视觉规范分类存放：整体方向、排版、布局、色彩。 | ✅ 可编辑 |
| `motion/source/` | 原始录屏副本，用于分析。与 `_inbox` 内容一致。 | ❌ 禁止修改 |
| `motion/keyframes/` | 从录屏提取的关键帧截图。 | ✅ ffmpeg 提取 |
| `motion/notes/` | 逐帧观察笔记、时间戳标注。 | ✅ 可编辑 |
| `docs/` | 结构化的分析文档，供 AI agent 和设计师阅读。 | ✅ 可编辑 |

---

## 如何新增参考素材

### 网页参考

1. 将截图或录屏放入 `_inbox/`
2. 命名格式：`{来源}-{功能描述}-{日期}.{ext}`
   - 示例：`mobbin-spotify-search-20250712.png`
3. 在 `docs/reference-index.md` 中登记

### 录屏参考

1. 放入 `_inbox/`
2. 运行 `ffmpeg` 提取关键帧到 `motion/keyframes/`
3. 在 `docs/motion-analysis.md` 和 `docs/reference-index.md` 中登记

### 截图参考

1. 放入 `_inbox/`（原始）或 `visual/` 对应子目录（分类副本）
2. 在 `docs/reference-index.md` 中登记

---

## 文件命名规范

| 类型 | 格式 | 示例 |
|------|------|------|
| 原始录屏 | `{来源}-{描述}-{日期}.mp4` | `flighty-globe-reference.mp4` |
| 关键帧 | `{序号}-{状态名}.png` | `01-australia-pacific-open.png` |
| 视觉参考截图 | `{来源}-{页面}-{描述}.png` | `mobbin-spotify-search-results.png` |
| 分析文档 | `{主题}.md` | `motion-analysis.md` |

---

## 文件类型说明

### 原始素材（禁止覆盖/修改/移动）

- `_inbox/` 中的所有文件
- `motion/source/` 中的副本

### 分析结果（可编辑）

- `docs/` 中的所有 Markdown 文件
- `motion/notes/` 中的笔记

### 提供给 AI Agent 的文件

以下文件供 Codex、Claude Code 和 Codify MCP 在设计和开发阶段使用：

| 文件 | 提供给 |
|------|--------|
| `docs/visual-brief.md` | Codex, Claude Code, Codify MCP |
| `docs/motion-analysis.md` | Codex, Claude Code, Codify MCP |
| `docs/mastergo-implementation-plan.md` | Codify MCP（主要）, Claude Code |
| `docs/reference-index.md` | Codex, Claude Code |
| `motion/keyframes/*.png` | Codify MCP（图层参考）, Claude Code |

---

## 重要规则

### 必须遵守

1. **不要直接修改 `_inbox/` 中的原始文件**。需要分析时，先复制到对应子目录。
2. **不要把参考网站的品牌素材直接用于正式产品**。Flighty 的品牌元素（Logo、品牌色、字体组合、特定 UI 布局）受版权保护，只能作为交互机制的参考。
3. **摄影地点推荐 App 的实际代码位于 `apps/web/`**。本目录仅用于设计参考，不包含任何运行时代码。
4. **design-reference 不属于运行时代码**，不应被打包进生产应用。确保构建配置（Vite、webpack 等）排除了此目录。

### 推荐做法

- 每个参考素材都在 `reference-index.md` 中登记
- 分析完成后在对应文档中标记分析状态
- 不确定的观察标记为"待验证"
- 关键帧提取后同步更新 `motion-analysis.md` 的截图引用

---

## 当前状态

| 项目 | 状态 |
|------|------|
| 目录结构 | ✅ 已创建 |
| 原始录屏 | ✅ 已就位：`_inbox/flighty-globe-reference.mp4` |
| 录屏副本 | ✅ 已复制：`motion/source/flighty-globe-reference.mp4` |
| 视频技术探测 | ✅ 已完成：`motion/notes/video-metadata.md` |
| 12 帧联系表 | ✅ 已生成：`motion/notes/contact-sheet.png` |
| 关键帧提取 | ✅ 已完成：6 张正式关键帧 |
| 选帧说明 | ✅ 已完成：`motion/notes/frame-selection-notes.md` |
| 视觉规范文档 | ✅ 已按实帧校准 |
| 动效分析文档 | ✅ 已按实帧复核；无证据项继续标记待验证 |
| MasterGo 落地计划 | ✅ 已切换为 6 帧证据计划 |
| 参考索引 | ✅ 已更新 |

### 本次录屏分析结果

- 源视频为 9.279167 s、1168 × 1440、平均约 30.2439 fps 的 H.264 Main MP4。
- 12 张观察帧按 4 × 3 排列在 `motion/notes/contact-sheet.png`。
- 6 张正式关键帧位于 `motion/keyframes/`，已裁切到 Mobbin 中的设备视口，避开浏览器外框和播放器覆盖层。
- 已确认星点、蓝白大气边缘、经度方向横向往返、固定白色面板、面板内搜索和右上固定控件。
- 手势触发、惯性参数、选中态、卡片内容切换和页面转场没有画面证据，继续标记为“待验证”。

详见：

- `motion/notes/video-metadata.md`
- `motion/notes/frame-selection-notes.md`
- `docs/motion-analysis.md`

---

## 版本记录

| 日期 | 变更 |
|------|------|
| 2026-07-12 | 初始化目录结构、创建分析文档框架 |
| 2026-07-13 | 完成视频探测、12 帧联系表、6 张正式关键帧和基于画面证据的文档修订 |
