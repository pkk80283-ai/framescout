import type { AnalyzeImages } from '../src/routes/analyze';
import type { SceneAnalysis } from '../src/types';

export const e2eLakeAnalysis: SceneAnalysis = {
  sceneTypes: ['湖景', '滨水', '人像'],
  backgroundElements: ['水面', '树木', '岸线', '湖岸植物'],
  spatialStructure: ['开阔水面', '近景人物', '远景湖岸'],
  poiKeywords: ['白堤', '苏堤', '曲院风荷', '茅家埠', '北山街'],
  shootingMood: ['自然', '安静', '松弛', '清新'],
  recommendationHint: '测试视觉提供方识别为开阔水面与湖岸人像场景',
};

export const e2eVisionProvider: AnalyzeImages = async (images) => {
  if (images.length < 1 || images.some((image) => image.buffer.length === 0)) {
    throw new Error('The test vision provider requires real image buffers');
  }
  return e2eLakeAnalysis;
};
