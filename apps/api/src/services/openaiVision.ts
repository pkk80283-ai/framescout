import type { SceneAnalysis, SceneCategory } from '../types';
import { HttpsProxyAgent } from 'https-proxy-agent';

export interface VisionImage {
  buffer: Buffer;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
}

export class AnalysisConfigurationError extends Error {
  constructor() {
    super('OPENAI_API_KEY is not configured');
    this.name = 'AnalysisConfigurationError';
  }
}

export class AnalysisProviderError extends Error {
  constructor(
    message: string,
    public readonly cause?: unknown,
    public readonly status?: number,
    public readonly code?: string,
  ) {
    super(message);
    this.name = 'AnalysisProviderError';
  }
}

const CATEGORY_LABELS: Record<Exclude<SceneCategory, 'auto'>, string> = {
  lake: '湖景 / 滨水人像',
  forest: '山林 / 自然植被',
  city: '城市 / 街景夜景',
  architecture: '建筑 / 空间外观',
  indoor: '室内 / 棚拍空间',
};

const DEMO_ANALYSIS_BY_CATEGORY: Record<SceneCategory, SceneAnalysis> = {
  auto: {
    sceneTypes: ['自然园林', '水景', '城市漫游'],
    backgroundElements: ['水面', '树影', '步道', '远山', '自然光'],
    spatialStructure: ['前景遮挡', '开阔中景', '纵深引导线'],
    poiKeywords: ['西湖', '白堤', '曲院风荷', '九溪'],
    shootingMood: ['安静', '清透', '纪实感'],
    recommendationHint: 'UI 演示模式：使用通用摄影偏好生成页面数据，仅用于界面走查与交互验证。',
  },
  lake: {
    sceneTypes: ['自然园林', '水景', '滨水人像'],
    backgroundElements: ['湖面', '垂柳', '拱桥', '远山', '柔和天光'],
    spatialStructure: ['开阔水面', '垂柳前景', '桥梁节点', '人物留白'],
    poiKeywords: ['西湖', '白堤', '苏堤', '曲院风荷'],
    shootingMood: ['松弛', '清新', '电影感'],
    recommendationHint: 'UI 演示模式：以湖景与滨水人像方向生成固定分析数据，适合检查推荐页面层级。',
  },
  forest: {
    sceneTypes: ['自然森林', '溪流', '茶园'],
    backgroundElements: ['竹林', '溪流', '石阶', '茶园', '斑驳光影'],
    spatialStructure: ['林间纵深', '溪流引导线', '山谷空间', '层叠前景'],
    poiKeywords: ['九溪烟树', '云栖竹径', '龙井村', '满觉陇'],
    shootingMood: ['幽静', '湿润', '森系'],
    recommendationHint: 'UI 演示模式：以山林和自然植被方向生成固定分析数据，用于无 API 的设计走查。',
  },
  city: {
    sceneTypes: ['城市街景', '商业街区', '夜景'],
    backgroundElements: ['现代建筑', '橱窗', '路灯', '车流', '霓虹反光'],
    spatialStructure: ['街道纵深', '建筑立面节奏', '街角节点', '城市天际线'],
    poiKeywords: ['湖滨步行街', '武林路', '钱江新城', '小河直街'],
    shootingMood: ['都市感', '纪实', '高对比'],
    recommendationHint: 'UI 演示模式：以城市街景与夜景方向生成固定分析数据，便于检查深色与高密度内容。',
  },
  architecture: {
    sceneTypes: ['现代建筑', '文化空间', '几何构成'],
    backgroundElements: ['清水混凝土', '玻璃幕墙', '水面', '草坪', '结构线条'],
    spatialStructure: ['建筑几何构成', '框景洞口', '大台阶空间', '对称轴线'],
    poiKeywords: ['中国美术学院', '良渚文化艺术中心', '天目里', '杭州大剧院'],
    shootingMood: ['克制', '秩序感', '现代'],
    recommendationHint: 'UI 演示模式：以建筑与空间外观方向生成固定分析数据，适合检查长标签排版。',
  },
  indoor: {
    sceneTypes: ['室内空间', '棚拍人像', '生活方式'],
    backgroundElements: ['落地窗', '木质家具', '白墙', '织物', '侧光'],
    spatialStructure: ['窗边侧光', '室内纵深', '框架构图', '留白背景'],
    poiKeywords: ['天目里', '南宋书房', '运河文化空间', '创意园区'],
    shootingMood: ['温暖', '私密', '编辑感'],
    recommendationHint: 'UI 演示模式：以室内与棚拍空间方向生成固定分析数据，完全不调用付费 API。',
  },
};

export function isAnalysisDemoMode(): boolean {
  return process.env.ANALYSIS_DEMO_MODE?.trim().toLowerCase() === 'true';
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

export function isSceneAnalysis(value: unknown): value is SceneAnalysis {
  if (typeof value !== 'object' || value === null) return false;
  const analysis = value as Record<string, unknown>;
  return isStringArray(analysis.sceneTypes) &&
    isStringArray(analysis.backgroundElements) &&
    isStringArray(analysis.spatialStructure) &&
    isStringArray(analysis.poiKeywords) &&
    isStringArray(analysis.shootingMood) &&
    typeof analysis.recommendationHint === 'string';
}

export function categoryInstruction(sceneCategory: SceneCategory): string {
  if (sceneCategory === 'auto') {
    return '用户选择让 AI 自动判断。请完全依据每张图片的视觉内容判断，不要套用预设场景。';
  }

  return `用户提供了“${CATEGORY_LABELS[sceneCategory]}”作为拍摄意图提示。它不是答案：必须先依据图片内容判断；若提示与图片冲突，以图片证据为准，不得直接复制提示词作为分析结果。`;
}

/**
 * Analyze every supplied image through OpenAI Vision and preserve the existing
 * SceneAnalysis contract consumed by recommendation, map and detail pages.
 */
export async function analyzeImagesWithAI(
  images: VisionImage[],
  sceneCategory: SceneCategory,
): Promise<SceneAnalysis> {
  if (images.length < 1 || images.length > 9) {
    throw new AnalysisProviderError('Vision analysis requires 1-9 images');
  }
  if (isAnalysisDemoMode()) {
    return structuredClone(DEMO_ANALYSIS_BY_CATEGORY[sceneCategory]);
  }

  const rawOpenAIKey = process.env.OPENAI_API_KEY;

  const apiKey = rawOpenAIKey?.trim();
  if (!apiKey || apiKey === 'sk-your-key-here') {
    throw new AnalysisConfigurationError();
  }

  try {
    const { OpenAI } = await import('openai');
    const proxyUrl = process.env.OPENAI_PROXY_URL?.trim();
    const openai = new OpenAI({
      apiKey,
      timeout: 25_000,
      maxRetries: 0,
      ...(proxyUrl ? { httpAgent: new HttpsProxyAgent(proxyUrl) } : {}),
    });
    const imageContents = images.map((image) => ({
      type: 'image_url' as const,
      image_url: {
        url: `data:${image.mimeType};base64,${image.buffer.toString('base64')}`,
        detail: 'high' as const,
      },
    }));

    const systemPrompt = `你是一位专业的杭州摄影场景分析助手。请真实分析用户上传的全部图片，并返回用于杭州地点推荐的结构化结果。

${categoryInstruction(sceneCategory)}

单张图片：分析该图的场景、背景元素、空间结构、情绪和地点关键词。
多张图片：逐张理解全部图片，提取共同视觉特征，同时在 recommendationHint 中简洁说明重要差异；不得只分析第一张，也不得因图片数量切换预设模板。

只返回以下严格 JSON 对象，不要包含 Markdown：
{
  "sceneTypes": ["2-4 个场景类型"],
  "backgroundElements": ["4-8 个真实可见背景元素"],
  "spatialStructure": ["2-4 个空间结构特征"],
  "poiKeywords": ["4-6 个与视觉特征相符的杭州真实地名或地标"],
  "shootingMood": ["2-4 个拍摄情绪或风格"],
  "recommendationHint": "20-60 字的完整中文建议，多图存在明显差异时一并说明"
}

所有字段必须存在。不要臆造图片中不存在的茶园、村舍、湖泊、建筑或人物。`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: systemPrompt },
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: `请分析这 ${images.length} 张图片。逐张读取视觉内容后，只返回约定的 JSON。`,
            },
            ...imageContents,
          ],
        },
      ],
      max_tokens: 1000,
      temperature: 0.2,
      response_format: { type: 'json_object' },
    });

    const text = response.choices[0]?.message?.content;
    if (!text) throw new AnalysisProviderError('Vision provider returned an empty response');

    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch (error) {
      throw new AnalysisProviderError('Vision provider returned invalid JSON', error);
    }
    if (!isSceneAnalysis(parsed)) {
      throw new AnalysisProviderError('Vision provider returned an invalid SceneAnalysis structure');
    }

    return parsed;
  } catch (error) {
    if (error instanceof AnalysisConfigurationError || error instanceof AnalysisProviderError) {
      throw error;
    }
    console.error("[OPENAI_PROVIDER_DIAG]", {
      name: error instanceof Error ? error.name : null,
      status:
        typeof error === "object" && error !== null && "status" in error
          ? error.status
          : null,
      code:
        typeof error === "object" && error !== null && "code" in error
          ? error.code
          : null,
      type:
        typeof error === "object" && error !== null && "type" in error
          ? error.type
          : null,
      requestId:
        typeof error === "object" && error !== null && "request_id" in error
          ? error.request_id
          : null,
    });
    const status = typeof error === 'object' && error !== null && 'status' in error && typeof error.status === 'number'
      ? error.status
      : undefined;
    const code = typeof error === 'object' && error !== null && 'code' in error && typeof error.code === 'string'
      ? error.code
      : undefined;
    throw new AnalysisProviderError('OpenAI vision analysis failed', error, status, code);
  }
}
