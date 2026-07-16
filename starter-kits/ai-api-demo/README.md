# AI 功能 Demo 模板

适合快速搭建以 AI 为核心的 Demo 项目。典型场景是调用大模型 API（Claude / GPT 等）完成智能分析、生成、推荐等功能。

---

## 适用场景

- AI 摄影作品分析器 — 上传照片 → AI 分析构图、色彩、情绪
- AI 文案生成器 — 输入关键词 → AI 生成多版本文案
- AI 作品集助手 — 输入经历 → AI 生成作品集描述
- AI 约拍方案生成器 — 输入需求 → AI 生成拍摄方案
- AI 聊天 / 问答 / 摘要 / 翻译 等任何 LLM 场景

---

## 技术架构

```
用户浏览器 → 前端 UI → 后端 API（或直接调用）→ Claude/GPT API → 返回结果
```

两种方式：
1. **纯前端**：前端直接调用 AI API（适合 Demo，但注意 Key 安全）
2. **前端 + 代理后端**：前端 → 自己的 API → AI API（推荐，保护 Key）

---

## 推荐技术栈

| 层 | 技术 |
|----|------|
| 前端 | React + Tailwind + Vite（从 react-tailwind-vite 模板起步） |
| AI API | Claude API / OpenAI API |
| 后端（可选） | Next.js API Routes / Express / Cloudflare Workers |
| 部署 | Vercel（前后端一起） |

---

## 项目结构建议

```
src/
├── App.tsx
├── lib/
│   ├── ai.ts            # AI API 调用封装
│   └── prompts.ts       # Prompt 模板
├── components/
│   ├── InputForm.tsx     # 用户输入区域
│   ├── ResultCard.tsx    # AI 结果展示
│   ├── LoadingState.tsx  # 加载状态（重要！）
│   └── ErrorState.tsx    # 错误状态
├── pages/
│   ├── HomePage.tsx
│   └── ResultPage.tsx
└── types/
    └── ai.ts            # AI 请求/响应类型定义
```

---

## AI API 调用封装示例

```ts
// src/lib/ai.ts
export interface AiRequest {
  prompt: string;
  image?: string;       // base64 图片（可选）
  maxTokens?: number;
}

export interface AiResponse {
  text: string;
  usage: { input: number; output: number };
}

export async function callAI(req: AiRequest): Promise<AiResponse> {
  const response = await fetch('/api/ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  });
  if (!response.ok) {
    throw new Error(`AI API 调用失败: ${response.status}`);
  }
  return response.json();
}
```

---

## 关键原则

1. **先跑通最简单的 Prompt**：先让 AI 返回"Hello World"，再逐步加复杂度
2. **结果流式返回**：用 Streaming 提升体验，不要让用户干等
3. **必须有加载状态**：AI 调用可能需要 5-30 秒，UI 必须反馈等待状态
4. **必须有错误处理**：API 可能超时、限流、返回格式错误
5. **结果可编辑**：AI 输出不是 100% 准确，让用户可以手动修改
6. **Prompt 设计参考**：[prompt-patterns.md](prompt-patterns.md)
