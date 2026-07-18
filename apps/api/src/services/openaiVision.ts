import type { SceneAnalysis, SceneCategory } from '../types';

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
  constructor(message: string, public readonly cause?: unknown) {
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
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey || apiKey === 'sk-your-key-here') {
    throw new AnalysisConfigurationError();
  }
  if (images.length < 1 || images.length > 9) {
    throw new AnalysisProviderError('Vision analysis requires 1-9 images');
  }

  try {
    const { OpenAI } = await import('openai');
    const openai = new OpenAI({ apiKey });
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
    throw new AnalysisProviderError('OpenAI vision analysis failed', error);
  }
}
