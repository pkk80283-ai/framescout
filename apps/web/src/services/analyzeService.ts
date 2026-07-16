import type { SceneAnalysis } from '../types';

// =============== Rich Mock Analysis Pool ===============
// Designed to cover the most common Hangzhou photo styles.
// The first entry (index 0) is the default for first-time visitors,
// matching the most common upload type: West Lake waterfront photos.

const MOCK_POOL: SceneAnalysis[] = [
  // 0 — West Lake waterfront (DEFAULT for first analysis)
  {
    sceneTypes: ['湖边', '水景', '自然风景', '水边人像'],
    backgroundElements: ['湖面', '水面', '树枝', '垂柳', '远山', '船', '小岛', '长椅'],
    spatialStructure: ['开阔空间', '水平构图', '前景/中景/远景分层', '水岸线'],
    poiKeywords: ['西湖', '白堤', '苏堤', '湖滨', '孤山', '杨公堤', '柳浪闻莺'],
    shootingMood: ['日系', '安静', '自然光', '清新', '柔和'],
    recommendationHint: '适合寻找有湖面、垂柳、远山和开阔水景的地点，西湖沿线是最佳选择',
  },
  // 1 — Retro streets
  {
    sceneTypes: ['复古街道', '民国建筑', '城市街景'],
    backgroundElements: ['梧桐树', '白墙', '青砖', '拱门', '石板路'],
    spatialStructure: ['纵深道路', '两侧建筑夹道', '线性透视'],
    poiKeywords: ['南山路', '北山街', '河坊街', '南宋御街', '西湖天地'],
    shootingMood: ['复古', '胶片感', '暖色调', '人文'],
    recommendationHint: '适合寻找有梧桐树、复古建筑和纵深感的街道，午后光线最佳',
  },
  // 2 — Classical gardens
  {
    sceneTypes: ['古典园林', '江南水乡', '古建筑'],
    backgroundElements: ['白墙黛瓦', '竹林', '水面倒影', '拱桥', '假山', '回廊'],
    spatialStructure: ['框景构图', '曲径通幽', '多层次空间'],
    poiKeywords: ['郭庄', '蒋庄', '花港观鱼', '曲院风荷', '三潭印月'],
    shootingMood: ['新中式', '清冷色调', '留白', '禅意'],
    recommendationHint: '适合寻找白墙黛瓦、竹林拱桥和精致园林构景的地点，阴天或小雨天更有意境',
  },
  // 3 — Tea plantations
  {
    sceneTypes: ['茶园', '田园', '山景'],
    backgroundElements: ['茶园梯田', '竹林', '云雾', '石板路', '村舍'],
    spatialStructure: ['层叠梯田', '山峦起伏', '开阔远景'],
    poiKeywords: ['龙井', '梅家坞', '云栖竹径', '九溪', '满觉陇'],
    shootingMood: ['自然', '清新', '薄雾', '绿意'],
    recommendationHint: '适合寻找茶园梯田、竹林小径和山间云雾的地点，清晨薄雾时最佳',
  },
  // 4 — City night
  {
    sceneTypes: ['城市夜景', '灯光', '水岸夜景'],
    backgroundElements: ['城市灯光', '水面倒影', '桥梁', '天际线', '霓虹灯'],
    spatialStructure: ['水岸倒影', '城市天际线', '桥梁灯光'],
    poiKeywords: ['湖滨银泰', '钱江新城', '城市阳台', '西湖音乐喷泉', '断桥'],
    shootingMood: ['夜景', '赛博朋克', '冷暖对比', '氛围感'],
    recommendationHint: '适合寻找有水岸倒影、城市灯光和桥梁的地点，蓝调时刻（日落后20分钟）最佳',
  },
];

// Always start with the West Lake waterfront mock for the best default experience
let mockIndex = 0;

// =============== Public API ===============

export type AnalysisProgress = {
  step: number;
  label: string;
  partial?: Partial<SceneAnalysis>;
};

/**
 * Analyze uploaded images via backend API or local mock.
 *
 * @param files        - 3-9 image files
 * @param onProgress   - Optional callback for progressive step updates
 * @returns SceneAnalysis with the new 6-field structure
 */
export async function analyzeImages(
  files: File[],
  onProgress?: (p: AnalysisProgress) => void
): Promise<SceneAnalysis> {
  // Reset mock index on each fresh analysis so the default (lake) experience works
  mockIndex = 0;

  // ===== Path A: Try backend API =====
  const formData = new FormData();
  files.forEach((file) => formData.append('images', file));

  try {
    const response = await fetch('/api/analyze', {
      method: 'POST',
      body: formData,
    });

    if (response.ok) {
      const data = await response.json();
      if (data.success && data.analysis) {
        console.log('[analyzeService] ✅ Backend analysis succeeded');
        // Also save to localStorage for cross-page persistence
        saveToStorage(data.analysis);
        await simulateProgress(data.analysis, onProgress);
        return data.analysis;
      }
    }
  } catch {
    console.warn('[analyzeService] Backend unreachable, using mock analysis');
  }

  // ===== Path B: Local mock fallback =====
  const mockResult = getMockAnalysis();
  console.log('[analyzeService] Using mock analysis:', mockResult.sceneTypes);
  saveToStorage(mockResult);
  await simulateProgress(mockResult, onProgress);
  return mockResult;
}

// =============== Internal ===============

function getMockAnalysis(): SceneAnalysis {
  const result = { ...MOCK_POOL[mockIndex % MOCK_POOL.length] };
  mockIndex++;
  return result;
}

function saveToStorage(analysis: SceneAnalysis): void {
  const json = JSON.stringify(analysis);
  sessionStorage.setItem('framescour_analysis', json);
  localStorage.setItem('framescour_analysis', json);
}

async function simulateProgress(
  result: SceneAnalysis,
  onProgress?: (p: AnalysisProgress) => void
): Promise<void> {
  const steps: { label: string; partial: Partial<SceneAnalysis> }[] = [
    {
      label: '正在识别场景类型...',
      partial: { sceneTypes: result.sceneTypes },
    },
    {
      label: '正在提取背景元素...',
      partial: {
        sceneTypes: result.sceneTypes,
        backgroundElements: result.backgroundElements,
        spatialStructure: result.spatialStructure,
      },
    },
    {
      label: '正在匹配杭州地点...',
      partial: {
        sceneTypes: result.sceneTypes,
        backgroundElements: result.backgroundElements,
        spatialStructure: result.spatialStructure,
        poiKeywords: result.poiKeywords,
        shootingMood: result.shootingMood,
      },
    },
    {
      label: '正在生成踩点地图...',
      partial: result,
    },
  ];

  for (let i = 0; i < steps.length; i++) {
    const delay = 800 + i * 300 + Math.random() * 400;
    await new Promise((r) => setTimeout(r, delay));
    onProgress?.({ step: i + 1, label: steps[i].label, partial: steps[i].partial });
  }
}
