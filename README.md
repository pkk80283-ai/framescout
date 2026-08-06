# FrameScout · AI 摄影踩点地图

> 上传一张摄影参考图，让 AI 理解画面语言，并推荐适合实地拍摄的杭州地点。

## 在线体验

👉 [立即打开 FrameScout Demo](https://papaya-jelly-6bedfe.netlify.app)

推荐使用桌面端 Chrome 或 Edge。上传一张摄影参考图后，系统会分析场景特征并推荐适合拍摄的地点。

## 项目解决的问题

摄影师和内容创作者经常能找到喜欢的参考画面，却很难快速判断现实中哪里能拍出相似的场景。传统踩点需要反复搜索地点、比较环境并规划路线，信息分散且耗时。

FrameScout 将参考图中的视觉特征转化为可计算的标签，再与杭州地点数据库匹配，帮助用户更快回答三个问题：去哪里拍、为什么适合、推荐程度有多高。

## 核心流程

上传摄影参考图
→ 千问视觉模型分析画面
→ 提取场景、光线、植被、空间和色调标签
→ 与地点数据库计算匹配度
→ 返回推荐地点与推荐指数

## 核心功能

- 支持上传 JPG、PNG、WEBP 摄影参考图。
- 浏览器端校验并压缩图片，保持比例且控制上传尺寸。
- 通过 Netlify Function 在服务端调用千问 `qwen3-vl-flash`，密钥不会进入前端。
- 提取场景、背景、建筑、地形、植被、光线、色调、空间和推荐风格标签。
- 将 AI 标签转换为地点匹配算法使用的结构，计算推荐指数。
- 展示杭州推荐地点、匹配理由、地点详情和路线规划界面。
- AI 请求失败时显示明确提示，不生成假的识别结果或推荐。

## 技术栈

| 层 | 技术 |
| --- | --- |
| 前端 | React 18、TypeScript、Vite 5、Tailwind CSS 3 |
| 服务端 | Node.js、Express、Netlify Functions |
| AI | 千问 `qwen3-vl-flash` 视觉模型 |
| 地点匹配 | TypeScript 标签匹配、Haversine 距离计算 |
| 地图 | 高德地图 JS API 2.0（可选）与现有地点分布界面 |
| 部署 | Netlify |

## 本地运行

### 1. 安装依赖

建议使用 Node.js 20 或更高版本。

```bash
npm install
npm run install:all
```

### 2. 配置服务端环境变量

在仓库根目录创建 `.env.local`，填写下方列出的变量。`.env.local` 已被 Git 忽略，不要提交到仓库。

### 3. 启动 Netlify Dev

```bash
npm run netlify:dev
```

浏览器打开 `http://localhost:8888`。本地接口由同源路径 `/.netlify/functions/analyze-image` 提供。

### 4. 构建生产版本

```bash
npm run build:netlify
```

生产前端输出目录为 `apps/web/dist`，Functions 位于 `apps/api/netlify/functions`。

## 环境变量

README 只列出变量名和模型默认值。真实值只能保存在本地 `.env.local` 或 Netlify 服务端环境中。

```env
DASHSCOPE_API_KEY=
DASHSCOPE_BASE_URL=
DASHSCOPE_MODEL=qwen3-vl-flash
```

## 项目结构

```text
framescout/
├── apps/
│   ├── web/                         # React 前端
│   │   ├── src/pages/               # 上传、分析、地图、详情和路线页面
│   │   ├── src/services/            # AI 请求与地点推荐流程
│   │   ├── src/utils/               # 图片压缩与匹配算法
│   │   └── src/types/               # TypeScript 类型
│   └── api/
│       ├── netlify/functions/       # 生产 Netlify Functions
│       └── src/                     # Express API
├── public-assets/                   # 地点与演示资源
├── netlify.toml                     # 构建、Functions 与重定向配置
└── package.json                     # Monorepo 脚本
```

## 生产接口

- 图片分析：`POST /.netlify/functions/analyze-image`
- 健康检查：`GET /health`

图片分析请求只从服务端读取千问环境变量。请勿将服务端密钥添加 `VITE_` 前缀，也不要将任何真实密钥写入前端代码、README 或 Git 历史。

## 当前 Demo 的限制

- 当前地点库主要包含 25 个杭州内置地点，尚未接入实时 POI 搜索。
- 未配置高德地图能力时，使用项目现有的地点分布界面。
- 路线距离和时间包含基于地点坐标的估算结果，暂不等同于实时导航。
- 每次只分析 1 张图片；浏览器会先压缩图片再发送到服务端。
- AI 分析依赖千问视觉服务和网络状态，请求失败时不会使用假的 fallback。
- 当前版本优先适配桌面端 Chrome 和 Edge，移动端体验仍在优化。

## 后续计划

- 接入实时 POI 搜索，动态扩展地点库。
- 接入真实步行、公交和驾车路线规划。
- 增加用户定位、地点收藏与历史踩点记录。
- 继续优化移动端交互和大图片上传体验。

## 仓库

GitHub：[`pkk80283-ai/framescout`](https://github.com/pkk80283-ai/framescout)
