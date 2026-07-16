# 旧版代码导入 组件库索引

## 快速定位
- 组件数据在 `components/*.json`。每个组件文件都自带 `name`、`description`、`cover`、`size`、`props`、`slots`、`instance_swap`。
- 图标数据在 `icons.json`，只能使用 `icons[].name` 中存在的图标名。
- 样式变量在 `variable.json`，使用 `var(...)` 时只能写真实存在的变量 `name`，例如 `{ "name": "填充色/常规" }` 写 `var(填充色/常规)`；禁止改写、直接写 `value`、或编造不存在的变量名。没有合适变量时写固定值。
- 本文件只负责导航。生成页面时，以具体组件 JSON、图标 JSON、变量 JSON 为准。

## 文件结构
- `components/` - 组件详情目录
- `components/{key}.json` - 单个组件详情
- `icons.json` - 图标列表
- `variable.json` - 设计变量

## 组件文件
- `001-route-spot-unselected.json`
- `002-route-timeline-stop.json`
- `003-route-transit-segment.json`
- `004-route-spot-selected.json`
- `005-route-summary.json`
- `006-route-primary-action.json`
- `007-nav-route-active.json`
