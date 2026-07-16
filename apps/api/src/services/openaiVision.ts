import type { SceneAnalysis } from '../types';

// =============== Rich Mock Analysis Pool ===============

const MOCK_POOL: SceneAnalysis[] = [
  {
    sceneTypes: ['湖边', '水景', '自然园林'],
    backgroundElements: ['水面', '树影', '长椅', '垂柳', '远山'],
    spatialStructure: ['开阔空间', '水平构图', '前景/中景/远景分层'],
    poiKeywords: ['西湖', '湖滨', '断桥', '白堤', '孤山'],
    shootingMood: ['日系', '安静', '自然光', '清新'],
    recommendationHint: '适合寻找有水面、树影、垂柳和开阔湖景的地点，建议清晨或黄昏拍摄',
  },
  {
    sceneTypes: ['复古街道', '民国建筑', '城市街景'],
    backgroundElements: ['梧桐树', '白墙', '青砖', '拱门', '石板路'],
    spatialStructure: ['纵深道路', '两侧建筑夹道', '线性透视'],
    poiKeywords: ['南山路', '北山街', '河坊街', '南宋御街', '西湖天地'],
    shootingMood: ['复古', '胶片感', '暖色调', '人文'],
    recommendationHint: '适合寻找有梧桐树、复古建筑和纵深感的街道，午后光线最佳',
  },
  {
    sceneTypes: ['古典园林', '江南水乡', '古建筑'],
    backgroundElements: ['白墙黛瓦', '竹林', '水面倒影', '拱桥', '假山', '回廊'],
    spatialStructure: ['框景构图', '曲径通幽', '多层次空间'],
    poiKeywords: ['郭庄', '蒋庄', '花港观鱼', '曲院风荷', '三潭印月'],
    shootingMood: ['新中式', '清冷色调', '留白', '禅意'],
    recommendationHint: '适合寻找白墙黛瓦、竹林拱桥和精致园林构景的地点，阴天或小雨天更有意境',
  },
  {
    sceneTypes: ['茶园', '田园', '山景'],
    backgroundElements: ['茶园梯田', '竹林', '云雾', '石板路', '村舍'],
    spatialStructure: ['层叠梯田', '山峦起伏', '开阔远景'],
    poiKeywords: ['龙井', '梅家坞', '云栖竹径', '九溪', '满觉陇'],
    shootingMood: ['自然', '清新', '薄雾', '绿意'],
    recommendationHint: '适合寻找茶园梯田、竹林小径和山间云雾的地点，清晨薄雾时最佳',
  },
  {
    sceneTypes: ['城市夜景', '灯光', '水岸夜景'],
    backgroundElements: ['城市灯光', '水面倒影', '桥梁', '天际线', '霓虹灯'],
    spatialStructure: ['水岸倒影', '城市天际线', '桥梁灯光'],
    poiKeywords: ['湖滨银泰', '钱江新城', '城市阳台', '西湖音乐喷泉', '断桥'],
    shootingMood: ['夜景', '赛博朋克', '冷暖对比', '氛围感'],
    recommendationHint: '适合寻找有水岸倒影、城市灯光和桥梁的地点，蓝调时刻（日落后20分钟）最佳',
  },
];

let mockIndex = 0;

// =============== Main Export ===============

/**
 * Analyze images using OpenAI Vision API.
 * Falls back to rich mock data when no API key is configured.
 *
 * Upgrading to real AI:
 *   1. Set OPENAI_API_KEY in apps/api/.env
 *   2. The prompt below instructs GPT-4o to return strict JSON
 *   3. Mock pool is bypassed automatically when the key is present
 */
export async function analyzeImagesWithAI(
  imageBuffers: Buffer[]
): Promise<SceneAnalysis> {
  const apiKey = process.env.OPENAI_API_KEY;

  // ---- Path A: No API key → mock ----
  if (!apiKey || apiKey === 'sk-your-key-here') {
    console.log('[openaiVision] No API key configured, returning mock analysis');
    return getMockAnalysis();
  }

  // ---- Path B: Real OpenAI Vision ----
  try {
    // Dynamic import so the package isn't required when using mock
    const { OpenAI } = await import('openai');
    const openai = new OpenAI({ apiKey });

    const imageContents = imageBuffers.map((buf) => ({
      type: 'image_url' as const,
      image_url: {
        url: `data:image/jpeg;base64,${buf.toString('base64')}`,
        detail: 'low' as const,
      },
    }));

    const SYSTEM_PROMPT = `你是一位专业的杭州摄影场景分析助手。用户上传了样片（参考照片），请分析这些样片的场景特征，用于在杭州地图上推荐适合拍摄类似照片的地点。

请以严格的 JSON 格式返回（不要包含任何 markdown 标记，只返回纯 JSON 对象）：

{
  "sceneTypes": ["场景类型标签，2-4个，如：湖边、复古街道、古典园林、茶园、城市夜景"],
  "backgroundElements": ["画面中的背景元素，4-8个，如：水面、树影、白墙黛瓦、梧桐树、竹林"],
  "spatialStructure": ["空间结构特征，2-4个，如：开阔空间、纵深道路、框景构图、层叠梯田"],
  "poiKeywords": ["在杭州地图上搜索的POI关键词，4-6个，如：西湖、南山路、龙井、河坊街"],
  "shootingMood": ["拍摄风格和情绪，2-4个，如：日系、复古、新中式、清新、胶片感"],
  "recommendationHint": "一句话总结：适合在杭州寻找什么样的地点拍摄，中文，20-40字"
}

要求：
- 所有字段必须存在，即使某些字段为空数组 []
- sceneTypes 必须是杭州常见的拍摄场景类型
- poiKeywords 必须是杭州真实的地名或地标
- recommendationHint 必须是一句完整的中文建议
- shootingMood 描述照片的情绪/风格，不是场景类型
- 不要返回任何 JSON 之外的文字`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: '请分析这组样片的场景特征，用于在杭州地图上推荐适合拍摄类似照片的地点。只返回 JSON。',
            },
            ...imageContents,
          ],
        },
      ],
      max_tokens: 800,
      temperature: 0.3,
      response_format: { type: 'json_object' },
    });

    const text = response.choices[0]?.message?.content || '';

    // Extract JSON — try direct parse first, then regex fallback
    try {
      const parsed = JSON.parse(text);
      // Validate structure
      if (
        Array.isArray(parsed.sceneTypes) &&
        Array.isArray(parsed.backgroundElements) &&
        Array.isArray(parsed.spatialStructure) &&
        Array.isArray(parsed.poiKeywords) &&
        Array.isArray(parsed.shootingMood) &&
        typeof parsed.recommendationHint === 'string'
      ) {
        console.log('[openaiVision] ✅ Real AI analysis succeeded');
        return parsed as SceneAnalysis;
      }
    } catch {
      // JSON parse failed, try regex extraction
    }

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const extracted = JSON.parse(jsonMatch[0]);
      console.log('[openaiVision] ⚠️ Extracted JSON via regex fallback');
      return extracted as SceneAnalysis;
    }

    console.warn('[openaiVision] Could not parse AI response, falling back to mock');
    return getMockAnalysis();
  } catch (error) {
    console.error('[openaiVision] AI analysis failed:', error);
    return getMockAnalysis();
  }
}

// =============== Mock Fallback ===============

function getMockAnalysis(): SceneAnalysis {
  const result = { ...MOCK_POOL[mockIndex % MOCK_POOL.length] };
  mockIndex++;
  return result;
}
