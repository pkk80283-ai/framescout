# FrameScout MasterGo V2 设计执行清单

> 制定日期：2026-07-13  
> 执行对象：MasterGo V2 设计文件  
> 本文只定义后续设计执行步骤；本轮不调用 Codify MCP、不修改 MasterGo、不修改 `apps/web/`、不提交 Git。

## 0. 执行边界

- [ ] 将 `apps/web/` 与 `apps/web/mastergo-export/` 中的旧页面仅作为内容、字段、状态与业务流程参考。
- [ ] 不直接覆盖、改造或续接旧版 HTML 导入页面。
- [ ] 为 V2 新建独立页面和独立根 Frame；旧导入页面保留原状，必要时统一放入 `Legacy Reference / Do Not Edit` 区域。
- [ ] 不从旧 HTML 导入层级复制容器结构；所有新页面从空白根节点开始搭建。
- [ ] 新页面的根 Frame、区块、卡片、列表、标签组、按钮组均使用干净的 Auto Layout；绝对定位只允许用于地图的空间合成层、固定前景控件和证据关键帧。
- [ ] 390 × 844 为主设计基准，同时检查 340 px 与 430 px 宽度；字号不随断点缩放。
- [ ] MasterGo 中只使用组件实例、样式变量与明确约束；避免硬编码重复样式、无意义 Group、深层碎片化嵌套和中文图层名。
- [ ] Codify MCP 的内容只在本文中记录为后续操作顺序，本轮不得实际调用。

## 1. 视觉方向摘要

### 1.1 总体方向

FrameScout V2 的方向是“编辑设计感的技术极简主义 × 沉浸式球体地图剧场”。浅色功能页像经过精细编排的摄影工具，依靠留白、层级、细边框和准确间距建立品质；地图与详情页进入深色空间，把球体和照片设为视觉主体。UI 色彩应收敛，照片承担主要自然色，蓝色只用于主操作、选中节点、路线与关键交互反馈。

统一原则：

- [ ] 使用系统中文字体栈；中文正文行高不低于 1.6，单行避免超过约 40 个中文字符。
- [ ] 使用 8 px 基础间距系统，允许 4 px 微调；页面、组件和列表间距均从统一 scale 取值。
- [ ] 浅色卡片采用白底、细边框、极浅阴影；深色详情卡采用半透明深灰、细边框和克制毛玻璃。
- [ ] 地图页主信息面板是例外：使用接近全宽的浅色不透明大圆角面板，不使用深色毛玻璃。
- [ ] 标签只表达分类，统一使用灰阶，不使用红、绿、橙、紫等彩色 badge。
- [ ] 图片保持原始自然色，使用 `cover` 逻辑与规定比例，不加滤镜、彩色遮罩或渐变叠层。
- [ ] 不使用 emoji 代替正式图标，不使用按钮渐变、文字阴影、厚重投影、旋转 spinner 或非必要霓虹效果。

### 1.2 浅色页面与深色地图页面的区别

| 维度 | 浅色功能页：上传、AI 分析 | 深色空间页：球体地图、地点详情 |
|---|---|---|
| 核心任务 | 输入、确认、阅读结构化分析 | 空间探索、地点比较、照片与数据决策 |
| 背景 | `#FFFFFF` / `#F5F5F7`，不做装饰渐变 | `#0A0A0F`；地图页可有稀疏低亮星点 |
| 主文字 | `#1A1A1E` | `#F5F5F7`；地图浅色面板内改用 `#111114` |
| 信息结构 | 单列、顺序阅读、卡片与表单导向 | 地图为背景/中景，固定 UI 为前景；详情页照片优先 |
| 卡片 | 白底、16 px 圆角、细边框、极浅阴影 | 详情卡为 20 px 深色毛玻璃；地图主面板为浅色不透明大圆角 |
| 蓝色 | 主 CTA、Hover / Focus、关键状态 | 选中地点、路线、主操作；普通节点保持白/灰 |
| 主要色彩来源 | 白、灰、少量蓝，以及样片缩略图 | 照片、暗色球体、克制的蓝白大气边缘 |
| 导航与控件 | 常规页面流内控件 | 固定屏幕空间；不得与球体运动层混合 |
| 响应式重点 | 标签换行、三列上传网格、长内容滚动 | 球体裁切、前景面板高度、安全区、图层遮挡 |

### 1.3 Flighty 球体交互：有证据支持的视觉机制

以下结论由 9.279167 s 录屏、12 张观察帧与 6 张正式关键帧共同支持：

- [ ] 黑色背景中存在稀疏白色星点，但星点是否为独立静止图层仍未证实。
- [ ] 地球直径明显大于设备视口宽度，左右发生裁切；画面以暗面为主，左侧有蓝白大气边缘和明显受光。
- [ ] 球面主要沿经度方向横向往返，画面依次出现澳大利亚、北太平洋与北美，并出现反向序列。
- [ ] 地理标签、浅蓝路线与端点跟随球面构图一起移动，应视为同一中景运动层。
- [ ] 底部接近全宽的白色不透明大圆角面板保持屏幕位置、尺寸与内容不变。
- [ ] 搜索框固定在白色前景面板内；右上地图/天气双按钮胶囊固定在屏幕空间。
- [ ] 录屏没有展示地点点击、选中环、卡片内容切换、详情跳转、缩放、俯仰或完整手势。
- [ ] 因此不得把“用户拖动”“idle 自转”“点击后自动定位”“惯性参数”“卡片 crossfade”写成 Flighty 事实；它们只能作为 FrameScout 产品假设单独验证。

## 2. 实现能力边界

### 2.1 可在 MasterGo 静态页面中实现

- [ ] 双场景颜色、文字、间距、圆角、边框、阴影和图片比例样式。
- [ ] 上传默认态、拖拽态、已选态、数量不足态、错误态和 CTA 可用/禁用态的静态变体。
- [ ] 分析进度、分析完成、标签组、推荐提示与 CTA 的静态状态。
- [ ] 地图的背景/中景/前景三层构图；不同经度角度的静态球体帧；地点节点、标签、路线与浅色固定面板。
- [ ] 详情页照片墙、地点元信息、评分明细、推荐理由、标签与操作区。
- [ ] 340 / 390 / 430 三种宽度下的静态布局、Auto Layout、Constraints 与安全区检查。
- [ ] 6 张 Flighty 截图作为锁定参考图层，以及基于它们重建的 6 个证据 Frame。

### 2.2 可通过 MasterGo 智能动画模拟

> 以下为原型模拟，不等同于真实 3D，也不自动成为录屏证据。

- [ ] 通过多个不同球体角度状态之间的 Smart Animate / dissolve，模拟经度方向横向往返。
- [ ] 通过同名 `SpotNode-*`、`SpotLabel-*` 的位置与透明度变化，模拟标注随球体移动及进入/离开可见区。
- [ ] 通过 `SelectedSpot` 的颜色、缩放与透明度变化，模拟 FrameScout 自定义的白点到蓝色细环选中态。
- [ ] 通过同名 `CardImage`、`CardTitle`、`CardMeta` 的透明度变化，模拟固定面板内内容切换。
- [ ] 通过 dissolve 或轻推移模拟分析页进入地图页、地图页进入详情页。
- [ ] 建议实验参数：球体状态 800–1200 ms / Ease In Out；选中 250 ms / Ease Out；卡片 300 ms / Ease Out；页面 350 ms / Ease In Out。所有参数必须标注“产品建议，待原型验证”。

### 2.3 只能在 React / Three.js 中真实实现

- [ ] 可连续拖拽的真实 3D 球体与任意经度旋转。
- [ ] 手势采样、速度跟随、物理惯性衰减、阻尼、边界与中断响应。
- [ ] 真实透视、球面贴图、实时光照、大气辉光和设备性能降级策略。
- [ ] 经纬度到屏幕坐标的实时投影，节点深度排序、背面遮挡、法线检测与标签碰撞避让。
- [ ] 地点选中后的真实目标定位、相机过渡、连续状态管理与数据驱动卡片同步。
- [ ] 路线在球面/地表的真实绘制、裁切和动画。
- [ ] 与推荐 API、浏览器存储、文件上传、错误恢复、真实地图或导航服务的集成。
- [ ] 响应式视口、Safe Area、触摸可访问性、键盘焦点、减少动态效果偏好和低性能设备适配。

## 3. 全局结构与命名规则

- [ ] MasterGo 页面顺序固定为：`00 Design System`、`01 Upload Page V2`、`02 AI Analysis Page V2`、`03 Globe Map Page V2`、`04 Spot Detail Page V2`、`05 Motion Keyframes`；可另建 `06 Responsive Check` 与 `07 Product Motion Experiments`，但实验页不得混入证据帧。
- [ ] 每个产品页至少创建 `390 / Base`，再创建 `340 / Check` 和 `430 / Check`；变体使用相同组件与图层语义。
- [ ] 根节点采用英文 PascalCase，例如 `UploadPage`、`AnalysisPage`、`GlobeMapPage`、`SpotDetailPage`。
- [ ] 重复内容用 Component / Instance；状态用 Variant；列表项使用同一组件实例，不复制不同命名的散件。
- [ ] 图层名表达语义而不是视觉坐标，例如 `ForegroundCard`，不使用 `Rectangle 143` 或 `Left Box`。
- [ ] 跨关键帧动画元素必须完全同名、同层级；固定前景不能嵌入 `Globe` 或 `SpotGroup`。
- [ ] 照片使用组件属性或替换实例内容，不因不同照片破坏组件结构。
- [ ] 所有根 Frame 启用 Clip Content；地图球体允许在根 Frame 内超宽，但必须由明确的 `GlobeStage` 容器管理。

## 4. 分页面设计任务

## 00｜Design System

### 保留的旧页面信息

- [ ] 保留产品名 `FrameScout`、上传/分析/地图/路线的业务语义，以及已有数据字段命名。
- [ ] 保留系统中文字体方向、移动端单列使用场景、图片 `cover` 逻辑和通用主 CTA / 次 CTA 语义。
- [ ] 旧页面的蓝色按钮、卡片、标签、导航只作为组件需求来源，不保留渐变、emoji、彩色 chips 或现有 DOM 层级。

### 要改变的视觉结构

- [ ] 建立 Light、Dark、Map Sheet 三组语义颜色变量；将地图浅色面板从普通深色卡片中独立出来。
- [ ] 建立 7 级文字样式、等宽数字规则、8 px 间距 scale、圆角、边框、阴影和图片比例规范。
- [ ] 组件展示区本身使用纵向 Auto Layout；每个组件族用独立 Section 与 Variant grid，不用散落画板。
- [ ] 正式图标替换旧页面 emoji；统一 20 / 24 px 图标框与描边风格。

### 需要复用的组件

- [ ] `Button / Primary`、`Button / Secondary`、`IconButton`。
- [ ] `Card / Light`、`Card / Dark`、`MapSheet / Light`。
- [ ] `Tag / Neutral`、`Input / Search`、`Input / Upload`。
- [ ] `PhotoThumbnail`：1:1、4:3、16:9、3:2。
- [ ] `ScoreRow`、`StatusRow`、`BottomNav / Item`、`BottomNav`、`ViewControl / Compact`。
- [ ] `SpotSummaryRow`、`PhotoGrid`、`SectionHeader`、`EmptyState`、`ErrorMessage`。

### 响应式风险

- [ ] Text Style 行高若使用比例值，Codify 转换后可能出现小数与基线偏差，需在 340 px 重点检查中文换行。
- [ ] Tag 文案长度不固定，必须允许 Wrap Content 与多行自动换行。
- [ ] Component 内部不应混用固定宽度与 Fill Container，避免 340 px 溢出或 430 px 留白失衡。
- [ ] 底部导航项数量、标签长度与 Safe Area 高度需统一确认。

### Codify MCP 后续操作顺序（本轮不执行）

1. 读取现有 MasterGo 文件结构，确认新建 `00 Design System`，不进入旧 HTML 导入页编辑。
2. 创建语义 Color Styles / Variables，再创建 Text Styles 与 Effect Styles。
3. 创建 spacing / radius / image-ratio 说明区。
4. 按“按钮 → 输入 → 标签 →图片 → 卡片 →评分/状态 →导航 →地图控件”的依赖顺序创建组件与 Variants。
5. 为组件设置 Auto Layout、Hug / Fill、最小高度、文字换行与图标槽位。
6. 统一英文命名，检查无硬编码重复色值、无无意义 Group、无 detached instance。
7. 在 340 / 390 / 430 组件测试容器中验证伸缩，再允许进入页面搭建。

## 01｜上传页 V2

### 保留的旧页面信息

- [ ] 产品标题、上传样片后获取摄影地点推荐的核心说明。
- [ ] 3–9 张数量规则、多文件上传、预览、单张删除、继续添加、已选数量、数量不足与分析失败状态。
- [ ] “开始智能踩点”主操作，以及杭州地区推荐的范围提示。
- [ ] 支持格式文案需要保留为业务信息，但最终格式列表待人工统一。

### 要改变的视觉结构

- [ ] 删除旧版大面积蓝色渐变 Hero、emoji 定位符、旋转 spinner 和过度强调的提示卡。
- [ ] 页面改为白色编辑式单列：克制 Header → 大型虚线上传区 → 3 列预览网格 → 数量/错误提示 → 主 CTA → 次级帮助信息。
- [ ] 上传区使用 20 px 圆角、2 px 灰色虚线；Drag Over 只改变蓝色边框和极浅背景。
- [ ] 删除按钮保持小型中性 IconButton，不使用红色；缩略图保持 1:1、12 px gap。
- [ ] 根页面和内容区使用纵向 Auto Layout；CTA 区根据内容高度选择随内容或底部安全区停靠，不复制两套页面结构。

### 需要复用的组件

- [ ] `Input / Upload`：Empty、DragOver、HasFiles、Disabled。
- [ ] `PhotoThumbnail / 1:1`、`IconButton / Remove`、`AddPhotoTile`。
- [ ] `Button / Primary`：Disabled、LoadingText、Enabled；Loading 不使用旋转图标。
- [ ] `ErrorMessage`、`CountHint`、`SectionHeader`。

### 响应式风险

- [ ] 340 px 仍需维持三列；计算缩略图宽度时必须由容器 Fill + 等分列控制，不能写死尺寸。
- [ ] 9 张缩略图会显著增加页面高度；CTA 不得遮盖最后一行缩略图或错误信息。
- [ ] 长格式文案和“至少需要 3 张”提示可能在 340 px 换行，需保持视觉层级。
- [ ] Web 拖拽态与移动端点击选择语义不同，静态稿需要同时表达但不能假装移动端支持拖拽手势。

### Codify MCP 后续操作顺序（本轮不执行）

1. 新建 `01 Upload Page V2` 与空白 `UploadPage / 390 / Empty` 根 Frame，设置纵向 Auto Layout、背景、页面 padding 与 Safe Area。
2. 实例化 Header、Upload、CountHint、Primary Button 和帮助文字，不复制旧 `upload.html` 图层。
3. 从 Empty 派生 DragOver、Selected-3、Selected-9、Error 与 Disabled 状态；仅替换组件 Variant 和内容。
4. 建立 3 列预览网格的 Auto Layout / Wrap 规则与删除按钮 overlay。
5. 复制为 340 / 430 检查 Frame，仅调整容器 padding，不改字体或拆组件。
6. 校验英文图层名、组件实例、Tab 顺序语义和导出结构。

## 03｜球体地图页 V2

> 按实施顺序，本页在上传页之后、分析页之前完成，用来先锁定 V2 的核心空间语言。

### 保留的旧页面信息

- [ ] “探索/推荐拍摄地点”的任务语义、推荐地点数量、推荐提示、按匹配度查看地点的逻辑。
- [ ] 地点名称、区域/地址、距离、综合评分、地点照片、推荐理由摘要与“查看详情”。
- [ ] 地图/列表之间的联动语义、进入路线规划的入口、空状态与加载状态需求。
- [ ] 旧二维地图、统计 chips 和推荐列表只提供字段参考，不保留其页面布局。

### 要改变的视觉结构

- [ ] 从旧版浅色二维地图 + 右侧/下方列表，重构为深色“背景球体 + 中景地点/路线 + 固定浅色前景面板”的三层剧场。
- [ ] `DeepSpace` 使用纯深黑与稀疏星点；`GlobeStage` 位于中上部，球体直径大于视口宽度并受根 Frame 裁切。
- [ ] 普通地点为小白/灰点与 11–13 px 白色标签；蓝色只用于 FrameScout 自定义的选中态和路线。
- [ ] 右上只保留紧凑的双按钮胶囊，不复刻传统地图缩放/图层工具栏。
- [ ] 底部 `ForegroundCard` 为接近全宽的浅色不透明大圆角面板，内部依次为标题、搜索、地点摘要与详情操作。
- [ ] `DeepSpace`、`GlobeStage`、`SpotGroup` 与 `ForegroundUI` 分层命名；球体和球面信息可绝对定位，前景面板内部必须使用 Auto Layout。
- [ ] 旧版 HTML / AMap 画面不得作为 V2 底图或直接覆盖对象。

### 需要复用的组件

- [ ] `MapSheet / Light`、`Input / Search`、`SpotSummaryRow`、`ScoreRow`。
- [ ] `ViewControl / Compact`、`SpotNode / Default`、`SpotNode / Selected`、`SpotLabel`、`RouteLine`。
- [ ] `Button / Primary` 或文字型 `PrimaryAction`、`BottomNav`。
- [ ] `PhotoThumbnail / 4:3`、`EmptyState`、`StatusRow`。

### 响应式风险

- [ ] 340 / 430 px 下球体必须始终是主视觉；不能简单按视口等比缩到不再超宽，也不能遮住右上控件。
- [ ] 浅色面板高度受搜索、地点标题换行和 Safe Area 影响；面板不可覆盖所有可见球体区域。
- [ ] 前景固定层与中景运动层若嵌套错误，会导致智能动画或后续 Codify 输出时一起移动。
- [ ] 长地点名、中文地址、距离和评分在 340 px 可能竞争空间；地点摘要需允许标题两行并保持 CTA 可见。
- [ ] 星点、标签和路线密度需在小屏降低，避免文字碰撞和纹理噪音。

### Codify MCP 后续操作顺序（本轮不执行）

1. 新建 `03 Globe Map Page V2` 与空白 `GlobeMapPage / 390 / Base`，先创建 `DeepSpace`、`GlobeStage`、`ForegroundUI` 三个顶层容器。
2. 放置锁定的 Flighty 参考图到画板外 `Evidence Reference` 区域，不把截图作为成品背景。
3. 构建静态球体、Atmosphere、Stars，再构建随球体的 `SpotGroup` 与 `RouteLine`。
4. 单独实例化固定 `ViewControl`、`ForegroundCard`、`SearchField` 与 `BottomNav`；检查它们不在 `GlobeStage` 内。
5. 使用真实 FrameScout 字段填充一个基准地点摘要，再创建 Loading、Empty、Selected 的产品状态。
6. 建立 340 / 430 检查 Frame，调整 GlobeStage 尺寸和页面 padding，保持组件结构不变。
7. 校验 z-order、Clip Content、同名图层和固定层坐标；暂不连接智能动画。

## 02｜AI 分析页 V2

### 保留的旧页面信息

- [ ] 返回上传页、样片缩略图条、样片数量与“AI 场景分析”任务语义。
- [ ] 识别场景类型、提取背景元素、匹配地点、生成踩点地图四阶段信息。
- [ ] `sceneTypes`、`backgroundElements`、`spatialStructure`、`shootingMood`、`poiKeywords`、`recommendationHint` 六类已有结果。
- [ ] 分析中、逐步揭示、完成、缺少数据回退等状态需求，以及“查看推荐地点”主 CTA。

### 要改变的视觉结构

- [ ] 删除旧版 emoji、彩色标签组、品牌渐变、彩色进度线、旋转 spinner 和大阴影 CTA。
- [ ] 采用浅色编辑式结构：顶部样片条与状态 → 克制的步骤/文字状态 → 中性结果卡片 → 推荐方向 → 进入深色地图的 CTA。
- [ ] 所有分类标签改为统一中性灰阶，通过标题和间距区分类别，不用颜色编码。
- [ ] 分析中只使用文字变化、低调 dot pulse 或逐项显现；完成态不使用“AI”装饰图标堆叠。
- [ ] 页面底部可用深色预览带或单次 dissolve 暗示即将进入地图，但浅色页背景本身不做大面积渐变。
- [ ] 结果区使用纵向 Auto Layout，TagGroup 使用 Wrap；Loading 与 Complete 尽量共享同一骨架，减少状态跳动。

### 需要复用的组件

- [ ] `PhotoThumbnail / 1:1`、`StatusRow`、`Card / Light`、`Tag / Neutral`。
- [ ] `SectionHeader`、`RecommendationCallout`、`Button / Primary`。
- [ ] 如新增“最佳时段”或“色彩倾向”，复用 `MetaRow` / `ColorSwatch`，但须先确认数据来源。

### 响应式风险

- [ ] 标签数量和中文长度不可预测，340 px 下必须自然换行，不允许水平挤压文字。
- [ ] 状态逐步显现会改变页面高度；CTA 出现时不能造成大幅跳动或覆盖内容。
- [ ] 样片 3–9 张的横向条需要清晰的溢出策略，避免缩略图压缩。
- [ ] “最佳时段”“色彩倾向”不在当前 `SceneAnalysis` 数据结构内，不能在设计中伪装为已存在的产品数据。

### Codify MCP 后续操作顺序（本轮不执行）

1. 新建 `02 AI Analysis Page V2` 与 `AnalysisPage / 390 / Loading` 空白根 Frame，建立共享页面骨架。
2. 实例化 Sample Strip、Status Section、Result Stack 与 CTA Slot；所有区块使用 Auto Layout。
3. 派生 Revealing-1…4 与 Complete 状态，通过 Variant / visibility 控制，不复制不同层级结构。
4. 填入六类已有分析数据；将未确认的新字段以注释占位而非正式内容落版。
5. 创建到地图页的 Prototype 连接占位，标注 300–350 ms dissolve 为产品建议，暂不当作证据。
6. 创建 340 / 430 检查 Frame，验证 Tag Wrap、缩略图溢出、长推荐文案与 CTA。
7. 校验同名状态图层、组件实例、英文命名与颜色变量引用。

## 04｜地点详情页 V2

### 保留的旧页面信息

- [ ] 地点名、地址、距离、用户评分、交通、开放程度、综合推荐指数与地点描述。
- [ ] 最佳拍摄时间、推荐理由、适合拍摄、场景类型与照片/参考作品。
- [ ] 六项核心评分：场景契合、背景元素、距离、交通、开放程度、拍摄时间；同时保留数据模型中的热门程度作为待确认字段。
- [ ] 地点不存在、返回地图、前往地点与加入/进入路线规划的业务需求。

### 要改变的视觉结构

- [ ] 从旧版浅色卡片堆叠改为深黑摄影详情：照片墙优先 → 深色毛玻璃信息卡 → 评分/理由 → 固定或顺序操作区。
- [ ] 首图使用全宽 3:2，后续照片使用 2 列 3:2、8 px gap、8 px 圆角、无阴影；照片保持自然色。
- [ ] 信息卡使用 20 px 深色毛玻璃，减少分隔线，优先用 24–32 px 留白建立层级。
- [ ] 评分条统一灰阶轨道与克制蓝色数值/进度，不继续使用红绿橙阈值配色。
- [ ] 标签统一中性，不使用 emoji 标题；操作区包含“前往这里”主按钮与“加入路线”次按钮。
- [ ] 页面主体用纵向 Auto Layout；照片墙用嵌套网格/Auto Layout；只有底部操作栏在确认固定方案后可使用屏幕固定。

### 需要复用的组件

- [ ] `PhotoGrid`、`PhotoThumbnail / 3:2`、`Card / Dark`。
- [ ] `ScoreRow`、`Tag / Neutral`、`MetaRow`、`SectionHeader`。
- [ ] `Button / Primary`、`Button / Secondary`、`BottomNav` 或返回控件。
- [ ] `EmptyState`、`PhotoCount`、`RecommendationReason`。

### 响应式风险

- [ ] 当前地点数据通常只有少量照片与参考作品，视觉规范要求至少 4 张；缺图时不能拉伸重复图片假装内容完整。
- [ ] 两列照片在 340 px 下仍需保持 3:2 和 8 px gap，避免高度不一致或圆角裁切异常。
- [ ] 长地址、最佳时段和推荐理由可能显著增高信息卡；底部固定操作栏若采用，必须为滚动内容预留 Safe Area。
- [ ] 六至七个评分维度的标签宽度在 340 px 可能压缩进度条，需采用两行或独立数值布局。

### Codify MCP 后续操作顺序（本轮不执行）

1. 新建 `04 Spot Detail Page V2` 与空白 `SpotDetailPage / 390 / Base`，设置深色根 Frame 和纵向滚动内容容器。
2. 先搭建 Photo Gallery，再实例化 Info Card、Score Stack、Reason、Tag Sections 与 Action Buttons。
3. 用一个真实杭州地点的完整字段填充基准页；缺失照片以明确 Placeholder 状态呈现，不复制同图凑数。
4. 派生 NotFound 与 ShortContent 状态；确认操作区是内容流内还是固定安全区。
5. 创建 340 / 430 检查 Frame，验证照片比例、长文案、评分行与底部操作。
6. 校验图片 `cover`、无滤镜、灰阶标签、蓝色使用与组件实例完整性。

## 05｜地图动效关键帧

### 保留的旧页面信息

- [ ] 复用 `03 Globe Map Page V2` 的 FrameScout 地点字段、地图前景面板、搜索、视图控件与导航组件。
- [ ] 旧版二维地图页面不作为动效基底；唯一外部视觉证据是 6 张正式 Flighty 关键帧与对应分析说明。

### 要改变的视觉结构

- [ ] 在页面左侧建立 `Evidence Reference`，依次放置并锁定 KF-01 至 KF-06 截图；截图只作对照，不参与成品导出。
- [ ] 在页面右侧建立 `Rebuilt Evidence Frames`，使用 FrameScout 组件重建 6 个状态，不直接把截图铺成成品页面。
- [ ] 所有证据 Frame 保持 `ForegroundCard`、`SearchField`、`ViewControl` 的位置、尺寸与内容一致，只改变球体、球面标签和路线构图。
- [ ] 将产品假设移到独立 `Product Motion Experiments`：Selected、Card Updated、Target Centered、Detail Transition；不得混入证据序列。
- [ ] 证据序列只连接 `01 → 02 → 03` 与 `04 → 05 → 06`；不得据此补写不存在的点击或自动播放起因。

### 需要复用的组件

- [ ] `GlobeStage`、`AtmosphereGlow`、`Stars`、`SpotGroup`、`RouteLine`。
- [ ] `MapSheet / Light`、`Input / Search`、`ViewControl / Compact`、`BottomNav`。
- [ ] `SpotNode / Default`、`SpotNode / Selected`、`SpotLabel`、`SpotSummaryRow`。

### 响应式风险

- [ ] 同名图层若位置层级或父节点不一致，Smart Animate 会产生跳变或 dissolve，而不是预期移动。
- [ ] Raster 球体角度图之间可能只能溶解，无法表现真实连续自转；不得以原型顺滑度替代工程可行性验证。
- [ ] 参考截图为 456 × 980，而产品基准为 390 × 844；需按比例对照空间关系，不能机械复制像素坐标。
- [ ] 前景面板内容若在证据帧中变化，会破坏“六帧固定”的直接证据。
- [ ] 340 / 430 的动效状态不必复制 6 × 3 全量画板，但至少需要用起点、中点、终点抽检固定层和裁切。

### Codify MCP 后续操作顺序（本轮不执行）

1. 新建 `05 Motion Keyframes`，创建锁定参考区与重建区。
2. 按 0.250、0.650、1.045、7.409、8.205、9.000 s 顺序导入 6 张参考截图并写明证据标签。
3. 从 `03 Globe Map Page V2` 基准 Frame 创建 6 个组件化状态，保持所有固定层同名同位。
4. 逐帧调整 `Globe`、`GlobeTexture`、`AtmosphereGlow`、`SpotGroup`、`SpotNode-*`、`SpotLabel-*`、`RouteLine`。
5. 运行连续性检查：父层、名称、z-order、Clip、固定层坐标、面板内容完全一致。
6. 仅为两段证据序列设置 Smart Animate / dissolve；标注参数为模拟值。
7. 另建产品实验区，再试验 Selected、Card crossfade、Target Centered 与 Detail Transition。
8. 在抽样 340 / 430 Frame 中复核球体裁切与前景固定，最后检查 Codify 可读命名。

### 6 个证据 Frame 清单

| ID | 时间 | 参考文件 | 重建重点 |
|---|---:|---|---|
| KF-01 | 0.250 s | `01-australia-pacific-open.png` | 澳大利亚左下、北太平洋居中、暗面与固定白色面板 |
| KF-02 | 0.650 s | `02-north-pacific-centered.png` | 第一段横向移动中间状态 |
| KF-03 | 1.045 s | `03-north-america-visible.png` | 北美进入右上、蓝色路线与端点清晰 |
| KF-04 | 7.409 s | `04-australia-centered.png` | 澳大利亚居中、左侧高光与大气边缘 |
| KF-05 | 8.205 s | `05-pacific-centered-return.png` | 回程北太平洋构图、固定前景复核 |
| KF-06 | 9.000 s | `06-north-america-return.png` | 北美回程，与 KF-03 对照往返重复 |

## 5. 页面实施顺序与阶段闸门

> 固定顺序：Design System → 上传页 → 地图页 → 分析页 → 详情页 → 动效。

| 阶段 | 页面 | 必须完成后才能进入下一阶段的条件 |
|---:|---|---|
| 1 | `00 Design System` | 颜色、文字、间距、图标与基础组件齐全；340/390/430 组件测试通过 |
| 2 | `01 Upload Page V2` | Empty、Selected、Error、Disabled 状态完成；三列网格和 CTA 不溢出 |
| 3 | `03 Globe Map Page V2` | 三层结构锁定；球体为主视觉；浅色前景面板与固定控件完成；响应式抽检通过 |
| 4 | `02 AI Analysis Page V2` | Loading、Revealing、Complete 共享骨架；字段边界明确；进入地图的视觉衔接确定 |
| 5 | `04 Spot Detail Page V2` | 照片优先结构、评分、理由、双操作完成；缺图与长内容状态可用 |
| 6 | `05 Motion Keyframes` | 6 个证据 Frame 连续性通过；产品实验与证据隔离；工程限制标注完整 |

阶段执行规则：

- [ ] 每阶段先完成 390 px 基准，再做 340 / 430 检查，不在下一页补救上游组件。
- [ ] 若页面需要新组件，先返回 `00 Design System` 建立正式组件，再回页面实例化。
- [ ] 地图页先于分析页，是为了先锁定明暗切换终点与核心空间语言，再设计分析页 CTA 和过渡。
- [ ] 动效最后执行，避免在静态结构、图层命名和响应式尚未稳定时制作脆弱连接。

## 6. 全局验收清单

### 视觉与结构

- [ ] 所有页面使用 Color / Text / Effect Styles，不存在同义硬编码样式。
- [ ] 所有新页面由干净 Auto Layout 构成；绝对定位仅出现在有明确空间合成理由的位置。
- [ ] 浅色页无大面积渐变；深色页无彩色标签；照片无滤镜；阴影克制。
- [ ] 地图页使用浅色固定面板，详情页使用深色毛玻璃卡，二者不混淆。
- [ ] 蓝色仅用于主 CTA、选中态、路线和关键反馈。
- [ ] 340 / 390 / 430 均无文字截断、按钮遮挡、图片拉伸和横向溢出。

### 证据与产品假设

- [ ] Flighty 已证实机制与 FrameScout 产品建议在画板和注释中清楚分开。
- [ ] 不把手势、自动旋转、惯性、选中态、卡片切换、详情转场写成录屏事实。
- [ ] 6 张截图保留来源、时间与文件名；播放器覆盖层和浏览器外框不进入设计证据。

### Codify 就绪

- [ ] 图层使用英文语义名，无 `Rectangle N`、`Group N` 等默认名。
- [ ] 重复元素为 Component Instance，状态为 Variant，图片为可替换属性。
- [ ] 动效状态的同名图层拥有相同父层与结构；固定前景不嵌入运动层。
- [ ] 不直接导出或覆盖旧 HTML 导入页面；只对 V2 独立页面进行后续 Codify 读取。
- [ ] Codify 生成代码前，先人工审查布局树与组件边界；生成结果不得直接覆盖 `apps/web/`。

## 7. 当前仍需人工判断的事项

1. 球体真实触发方式：手势拖动、自动播放、点击定位或组合方式。
2. 是否支持 X 轴俯仰、缩放、双击、长按和双指手势。
3. 惯性、阻尼、缓动曲线、每段旋转角度与减少动态效果策略。
4. 星点是否为独立静止层；球体纹理、大气辉光与受光面的精确视觉参数。
5. 普通地点密度、标签碰撞、背面淡出、选中蓝环和自动定位的最终产品规则。
6. 固定面板内容切换、地图进入详情、分析进入地图的最终转场方式。
7. 上传格式冲突：视觉文档写 JPG / PNG / HEIC，现有代码接受 JPG / PNG / WebP；需产品和工程统一。
8. 分析页是否新增“推荐时段”和“色彩倾向”；当前 `SceneAnalysis` 没有对应字段。
9. 详情评分维度是否包含“热门程度”；视觉计划、旧组件与数据模型目前不完全一致。
10. 地图页和详情页 Bottom Nav 的最终信息架构，以及地图浅色面板与导航的叠放关系。
11. 上传页和详情页主操作是随内容滚动还是固定在底部安全区。
12. 详情页至少 4 张照片的素材来源；现有地点数据通常不足，需补充真实资产或定义缺图状态。
13. 右上双按钮在 FrameScout 中分别代表地图/天气、地图/环境或其他产品能力。
14. MasterGo Smart Animate 对路径、透明度与栅格球体帧的实际兼容效果，需要后续原型实测。

## 8. 资料依据

- `design-reference/docs/visual-brief.md`
- `design-reference/docs/motion-analysis.md`
- `design-reference/docs/mastergo-implementation-plan.md`
- `design-reference/docs/reference-index.md`
- `design-reference/motion/notes/frame-selection-notes.md`
- `design-reference/motion/keyframes/01-australia-pacific-open.png`
- `design-reference/motion/keyframes/02-north-pacific-centered.png`
- `design-reference/motion/keyframes/03-north-america-visible.png`
- `design-reference/motion/keyframes/04-australia-centered.png`
- `design-reference/motion/keyframes/05-pacific-centered-return.png`
- `design-reference/motion/keyframes/06-north-america-return.png`
- `apps/web/`（仅用于旧版内容、字段和状态参考）
