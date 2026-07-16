# FrameScout MasterGo 静态导出清单

导出基准：390px 手机界面。所有 HTML 均为独立静态文档，不包含 React、React Router、JavaScript、API、`fetch` 或浏览器存储依赖。

| 文件名 | 对应 React 页面/组件 | 对应路由 | 对应状态 | 静态化替代内容 |
|---|---|---|---|---|
| `upload.html` | `src/pages/UploadPage.tsx`、`src/components/upload/ImageUploader.tsx` | `/` | 上传首页默认空状态 | 上传框仅保留视觉，不唤起文件选择器；开始按钮不执行 |
| `analysis.html` | `src/pages/AnalysisPage.tsx` | `/analysis` | AI 分析完成后的完整可滚动长页面 | 四步分析直接显示完成；所有分析区块和最底部 CTA 默认可见 |
| `map.html` | `src/pages/MapRecommendPage.tsx`、`src/components/map/AMapView.tsx`、`src/components/map/SpotHoverCard.tsx`、`src/components/spots/SpotCard.tsx` | `/map` | 地图推荐完成态，包含地点悬浮卡片 | 高德地图/动态模拟地图冻结为 CSS 静态底图；标记、用户光圈、悬浮卡片和列表固定显示 |
| `detail.html` | `src/pages/SpotDetailPage.tsx`、`src/components/spots/SpotScore.tsx`、`src/components/spots/SpotGallery.tsx` | `/spot/spot-001` | 柳浪闻莺完整推荐详情 | 推荐分数、理由、评分条和图片墙使用固定展示数据；前往按钮不导航 |
| `route.html` | `src/pages/RoutePlannerPage.tsx`、`src/components/map/RoutePanel.tsx`、`src/components/spots/SpotCard.tsx` | `/route` | 多地点路线规划完成态 | 路线计算、重新规划、保存及高德导航均替换为静态视觉；路线时间线固定显示 |
| `states/upload-empty.html` | `src/pages/UploadPage.tsx`、`src/components/upload/ImageUploader.tsx` | `/` | 未上传空状态 | 文件选择和拖拽逻辑移除 |
| `states/upload-selected.html` | `src/pages/UploadPage.tsx`、`src/components/upload/ImageUploader.tsx` | `/` | 已选择 3 张样片、开始按钮可用 | 使用 `assets` 中的本地固定图片；添加、删除和分析操作不执行 |
| `states/analysis-loading.html` | `src/pages/AnalysisPage.tsx` | `/analysis` | 数据守卫加载态 | 加载动画冻结为静态旋转环视觉，不读取存储、不自动跳转 |
| `states/analysis-complete.html` | `src/pages/AnalysisPage.tsx` | `/analysis` | 分析完成关键状态 | 分析进度、结果摘要和 CTA 固定可见 |

## 本地资源

| 文件名 | 用途 | 来源处理 |
|---|---|---|
| `assets/lake.jpg` | 上传样片、地图浮层、详情头图、路线地点图 | 固定公开 Unsplash 图片已下载为本地文件 |
| `assets/forest.jpg` | 上传样片、推荐卡片、详情图片墙、路线地点图 | 固定公开 Unsplash 图片已下载为本地文件 |
| `assets/mountain.jpg` | 上传样片、推荐卡片、详情图片墙、路线地点图 | 固定公开 Unsplash 图片已下载为本地文件 |

## 未单独生成的界面

- 上传错误、分析请求中、分析失败、地图空状态、地点不存在、路线空状态和路线已保存提示均是现有页面内的短暂状态，不是独立路由。根据本次指定的 `states` 范围，没有额外拆成 HTML。
- 地图推荐列表隐藏态、地图 Hover 浮层态、路线单点/多点切换态均属于同一路由内变化。主导出页已选择信息最完整的最终可见状态，其中地图 Hover 浮层直接固定显示，路线页固定展示多地点完成态。
- 项目中不存在独立模态弹窗或真正的抽屉组件，因此没有生成 modal/drawer 文件。

## 静态约束

- 所有页面宽度固定为 390px，页面高度由内容自然撑开。
- 每份 HTML 内联主要 CSS，并使用系统中文字体栈。
- 所有照片均通过相对路径读取 `assets`，离线打开不依赖远程图片服务。
- SVG 图标直接内嵌在 HTML；Emoji 图标保持与当前 React 页面一致。
