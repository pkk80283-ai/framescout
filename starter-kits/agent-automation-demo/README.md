# 自动化 Agent Demo 模板

适合搭建自动化 Agent 类 Demo。Agent 与普通 AI 调用的区别在于：Agent 有自己的执行循环（观察→思考→行动→观察），可以操作工具、访问文件、执行多步骤任务。

---

## 适用场景

- **公众号文章整理 Agent**：读取文章 → 提取要点 → 分类归档 → 生成摘要
- **竞赛信息收集 Agent**：搜索竞赛 → 提取截止日期/要求 → 整理成表格 → 设置提醒
- **文件整理 Agent**：扫描文件夹 → 识别文件类型 → 重命名 → 归档
- **截图分析 Agent**：读取截图 → OCR 识别 → 提取信息 → 生成报告
- **数据采集 Agent**：爬取网页 → 提取数据 → 清洗 → 导出
- **社交媒体发布 Agent**：读取内容 → 改写 → 配图 → 定时发布

---

## Agent 架构模式

```
用户触发 → Agent 启动
              ↓
         ┌──────────────────┐
         │  1. 理解任务      │
         │  2. 制定计划      │
         │  3. 执行第一步     │
         │  4. 观察结果      │
         │  5. 决定下一步     │  ← 循环直到完成
         │  6. 报告完成      │
         └──────────────────┘
              ↓
         输出结果 + 日志
```

---

## 关键设计原则

### 1. 每一步都记录日志

Agent 的每一步操作都要记录，方便排查和复盘。

```ts
interface AgentLog {
  timestamp: string;
  step: number;
  action: string;       // 做了什么
  observation: string;   // 观察到了什么
  decision: string;      // 下一步决定
  error?: string;        // 错误信息
}
```

### 2. 设置安全边界

Agent 能做什么、不能做什么，必须有明确规则。见 [safety-checklist.md](safety-checklist.md)。

### 3. 支持人工接管

在关键操作前暂停，等待人工确认。

```ts
async function executeStep(action: Action): Promise<void> {
  if (action.risk === 'high') {
    const approved = await askUserApproval(action);
    if (!approved) return;
  }
  // 执行操作
}
```

### 4. 失败重试 + 降级

```ts
async function executeWithRetry(action: Action, maxRetries = 3): Promise<Result> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await execute(action);
    } catch (e) {
      if (i === maxRetries - 1) {
        return { status: 'failed', error: e.message };
      }
      await sleep(1000 * (i + 1)); // 递增等待
    }
  }
}
```

---

## 项目结构建议

```
agent-demo/
├── src/
│   ├── agent/
│   │   ├── index.ts         # Agent 主循环
│   │   ├── planner.ts       # 任务规划
│   │   ├── executor.ts      # 执行器
│   │   └── tools/           # Agent 可用的工具
│   │       ├── file-reader.ts
│   │       ├── web-search.ts
│   │       ├── text-processor.ts
│   │       └── reporter.ts
│   ├── lib/
│   │   ├── logger.ts        # 日志系统
│   │   └── safety.ts        # 安全检查
│   └── types/
│       └── agent.ts
├── logs/                    # 运行日志
├── safety-checklist.md      # 从模板复制
└── README.md
```

---

## 最小可行 Agent 示例

```ts
// 最简单的 Agent 循环
async function runAgent(task: string) {
  let done = false;
  let step = 0;

  while (!done && step < 20) {
    step++;
    const plan = await think(task);
    const action = plan.nextAction;

    log(step, action);

    if (action.type === 'done') {
      done = true;
      break;
    }

    const result = await execute(action);
    const observation = observe(result);

    if (observation.isError) {
      // 处理错误，决定是否重试或跳过
    }
  }

  return summarize();
}
```

---

## 关键原则

1. **先小规模测试**：先跑 5 条测试数据，确认无误再扩大
2. **日志即文档**：日志写得够清楚，就不需要额外写文档
3. **可随时中断**：支持 Ctrl+C 安全退出，不留下脏数据
4. **结果可验证**：每次运行后，人工抽查结果质量
