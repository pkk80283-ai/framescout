import type { QwenVisionAnalysis, SceneAnalysis } from '../types';
import { compressImageToDataUrl } from '../utils/compressImages';

// =============== Public API ===============

export class AnalysisCompressionError extends Error {
  public readonly cause?: unknown;

  constructor(cause?: unknown) {
    super('Image compression failed');
    this.name = 'AnalysisCompressionError';
    this.cause = cause;
  }
}

export class AnalysisRequestError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
    public readonly cause?: unknown,
  ) {
    super(message);
    this.name = 'AnalysisRequestError';
  }
}

/**
 * Analyze one uploaded image via the same-origin Netlify Function.
 *
 * @returns A safely normalized Qwen result adapted to the existing spot matcher.
 */
export async function analyzeImage(file: File): Promise<SceneAnalysis> {
  let image: `data:image/jpeg;base64,${string}`;
  try {
    image = await compressImageToDataUrl(file);
  } catch (error) {
    throw new AnalysisCompressionError(error);
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 30_000);
  try {
    const response = await fetch('/.netlify/functions/analyze-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image }),
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new AnalysisRequestError(`Image analysis failed with ${response.status}`, response.status);
    }

    const data: unknown = await response.json();
    if (!isAnalyzeResponse(data)) throw new AnalysisRequestError('Image analysis response is invalid');

    const analysis = toSceneAnalysis(normalizeQwenAnalysis(data.analysis));
    saveToStorage(analysis);
    return analysis;
  } catch (error) {
    if (error instanceof AnalysisRequestError) throw error;
    throw new AnalysisRequestError('Image analysis request failed', undefined, error);
  } finally {
    window.clearTimeout(timeoutId);
  }
}

// =============== Internal ===============

function isAnalyzeResponse(
  value: unknown,
): value is { success: true; model: string; analysis: unknown } {
  if (typeof value !== 'object' || value === null) return false;
  const response = value as Record<string, unknown>;
  return response.success === true &&
    typeof response.model === 'string' &&
    typeof response.analysis === 'object' &&
    response.analysis !== null;
}

function safeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim())
    .filter(Boolean))];
}

function normalizeQwenAnalysis(value: unknown): QwenVisionAnalysis {
  const raw = typeof value === 'object' && value !== null
    ? value as Record<string, unknown>
    : {};
  const confidence = typeof raw.confidence === 'number' && Number.isFinite(raw.confidence)
    ? Math.max(0, Math.min(1, raw.confidence))
    : 0.5;

  return {
    sceneTypes: safeStringArray(raw.sceneTypes),
    backgroundElements: safeStringArray(raw.backgroundElements),
    architecture: safeStringArray(raw.architecture),
    terrain: safeStringArray(raw.terrain),
    vegetation: safeStringArray(raw.vegetation),
    lighting: safeStringArray(raw.lighting),
    colorTone: safeStringArray(raw.colorTone),
    spatialFeatures: safeStringArray(raw.spatialFeatures),
    recommendedStyles: safeStringArray(raw.recommendedStyles),
    confidence,
  };
}

function uniqueTags(...groups: string[][]): string[] {
  return [...new Set(groups.flat())];
}

/** Maps all nine Qwen tag groups into fields consumed by the existing matcher. */
export function toSceneAnalysis(vision: QwenVisionAnalysis): SceneAnalysis {
  const poiKeywords = uniqueTags(
    vision.sceneTypes,
    vision.backgroundElements,
    vision.architecture,
    vision.terrain,
    vision.vegetation,
    vision.lighting,
    vision.colorTone,
    vision.spatialFeatures,
    vision.recommendedStyles,
  );
  const shootingMood = uniqueTags(vision.lighting, vision.colorTone, vision.recommendedStyles);
  const summaryTags = uniqueTags(vision.recommendedStyles, vision.sceneTypes).slice(0, 3);

  return {
    ...vision,
    spatialStructure: [...vision.spatialFeatures],
    poiKeywords,
    shootingMood,
    recommendationHint: summaryTags.length > 0
      ? `将根据 ${summaryTags.join('、')} 等真实画面特征匹配摄影地点。`
      : '已完成画面分析，将根据识别到的视觉特征匹配摄影地点。',
  };
}

function saveToStorage(analysis: SceneAnalysis): void {
  const json = JSON.stringify(analysis);
  sessionStorage.setItem('framescour_analysis', json);
  localStorage.setItem('framescour_analysis', json);
}
