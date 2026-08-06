import type { QwenVisionAnalysis } from '../types';

export type FallbackAnalysisInput = File | `data:image/${string}`;

const SAMPLE_LONG_EDGE = 160;
const FALLBACK_CONFIDENCE = 0.42;

function uniqueTags(...groups: string[][]): string[] {
  return [...new Set(groups.flat())];
}

function buildStableDefaults(): QwenVisionAnalysis {
  return {
    sceneTypes: ['通用场景'],
    backgroundElements: ['自然环境'],
    architecture: [],
    terrain: [],
    vegetation: [],
    lighting: ['自然光'],
    colorTone: ['自然色调', '中等饱和'],
    spatialFeatures: ['主体突出'],
    recommendedStyles: ['自然写真'],
    confidence: 0.38,
  };
}

async function loadBitmap(input: FallbackAnalysisInput): Promise<ImageBitmap> {
  if (input instanceof File) return createImageBitmap(input);
  const response = await fetch(input);
  const blob = await response.blob();
  return createImageBitmap(blob);
}

/**
 * Produces a deterministic, local-only analysis when the real vision API is unavailable.
 * The small sampling canvas keeps the work bounded even for large uploaded photos.
 */
export async function buildFallbackAnalysis(
  input: FallbackAnalysisInput,
): Promise<QwenVisionAnalysis> {
  let bitmap: ImageBitmap | null = null;
  try {
    bitmap = await loadBitmap(input);
    const scale = Math.min(1, SAMPLE_LONG_EDGE / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) return buildStableDefaults();
    context.drawImage(bitmap, 0, 0, width, height);

    const pixels = context.getImageData(0, 0, width, height).data;
    let redTotal = 0;
    let greenTotal = 0;
    let blueTotal = 0;
    let luminanceTotal = 0;
    let saturationTotal = 0;
    let pixelCount = 0;

    for (let index = 0; index < pixels.length; index += 4) {
      if (pixels[index + 3] < 32) continue;
      const red = pixels[index];
      const green = pixels[index + 1];
      const blue = pixels[index + 2];
      const maxChannel = Math.max(red, green, blue) / 255;
      const minChannel = Math.min(red, green, blue) / 255;

      redTotal += red;
      greenTotal += green;
      blueTotal += blue;
      luminanceTotal += (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255;
      saturationTotal += maxChannel === 0 ? 0 : (maxChannel - minChannel) / maxChannel;
      pixelCount += 1;
    }

    if (pixelCount === 0) return buildStableDefaults();

    const averageRed = redTotal / pixelCount;
    const averageGreen = greenTotal / pixelCount;
    const averageBlue = blueTotal / pixelCount;
    const averageLuminance = luminanceTotal / pixelCount;
    const averageSaturation = saturationTotal / pixelCount;
    const channelSpread = Math.max(averageRed, averageGreen, averageBlue) -
      Math.min(averageRed, averageGreen, averageBlue);

    const sceneTypes: string[] = [];
    const backgroundElements: string[] = [];
    const terrain: string[] = [];
    const vegetation: string[] = [];
    const lighting: string[] = [];
    const colorTone: string[] = [];
    const spatialFeatures: string[] = [];
    const recommendedStyles: string[] = ['自然写真'];

    if (averageLuminance >= 0.68) {
      lighting.push('自然光', '明亮');
    } else if (averageLuminance <= 0.34) {
      lighting.push('柔和光', '低照度');
    } else {
      lighting.push('自然光', '光线均衡');
    }

    if (averageSaturation < 0.22) {
      colorTone.push('低饱和');
    } else if (averageSaturation > 0.5) {
      colorTone.push('高饱和');
    } else {
      colorTone.push('中等饱和');
    }

    if (channelSpread < 18) {
      colorTone.push('灰调');
    } else if (averageBlue >= averageRed + 10 && averageBlue >= averageGreen + 5) {
      colorTone.push('冷色系', '偏蓝灰');
      sceneTypes.push('湖景', '自然景观');
      backgroundElements.push('水面', '天空');
      terrain.push('滨水空间');
    } else if (averageGreen >= averageRed + 8 && averageGreen >= averageBlue + 5) {
      colorTone.push('偏绿', '自然色调');
      sceneTypes.push('自然景观');
      backgroundElements.push('自然环境', '绿植');
      vegetation.push('自然植被');
    } else if (averageRed >= averageBlue + 12 && averageRed >= averageGreen) {
      colorTone.push('暖色系');
      backgroundElements.push('暖色环境');
    } else {
      colorTone.push('自然色调');
      backgroundElements.push('自然环境');
    }

    const aspectRatio = bitmap.width / bitmap.height;
    if (aspectRatio < 0.9) {
      sceneTypes.push('人像取向');
      spatialFeatures.push('竖向构图', '主体突出');
      recommendedStyles.push('环境人像');
    } else if (aspectRatio > 1.15) {
      sceneTypes.push('风景取向');
      spatialFeatures.push('横向构图', '开阔构图');
      recommendedStyles.push('风光摄影');
    } else {
      sceneTypes.push('通用场景');
      spatialFeatures.push('均衡构图', '主体突出');
    }

    return {
      sceneTypes: uniqueTags(sceneTypes, ['通用场景']),
      backgroundElements: uniqueTags(backgroundElements, ['自然环境']),
      architecture: [],
      terrain: uniqueTags(terrain),
      vegetation: uniqueTags(vegetation),
      lighting: uniqueTags(lighting),
      colorTone: uniqueTags(colorTone),
      spatialFeatures: uniqueTags(spatialFeatures, ['主体突出']),
      recommendedStyles: uniqueTags(recommendedStyles),
      confidence: FALLBACK_CONFIDENCE,
    };
  } catch (error) {
    console.warn('[FrameScout] 基础分析无法读取像素，使用稳定默认标签', error);
    return buildStableDefaults();
  } finally {
    bitmap?.close();
  }
}
