import type { AnalysisMode, QwenVisionAnalysis, SceneAnalysis } from '../types';
import { buildFallbackAnalysis } from '../utils/buildFallbackAnalysis';
import { compressImageToDataUrl } from '../utils/compressImages';

const ANALYSIS_TAG_FIELDS = [
  'sceneTypes',
  'backgroundElements',
  'architecture',
  'terrain',
  'vegetation',
  'lighting',
  'colorTone',
  'spatialFeatures',
  'recommendedStyles',
] as const satisfies readonly (keyof QwenVisionAnalysis)[];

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
 * The real API always runs first. Any request or response failure falls back to
 * deterministic browser-side analysis and still returns the matcher structure.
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

    const analysis = toSceneAnalysis(normalizeQwenAnalysis(data.analysis), 'qwen');
    saveToStorage(analysis);
    return analysis;
  } catch (error) {
    console.error('[FrameScout] 千问视觉分析失败，启用基础分析模式', error);
    const fallbackVision = await buildFallbackAnalysis(image);
    const fallbackAnalysis = toSceneAnalysis(fallbackVision, 'fallback');
    saveToStorage(fallbackAnalysis);
    return fallbackAnalysis;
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
    hasValidAnalysisShape(response.analysis);
}

function hasValidAnalysisShape(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null) return false;
  const analysis = value as Record<string, unknown>;
  return ANALYSIS_TAG_FIELDS.every((field) => (
    Array.isArray(analysis[field]) &&
    (analysis[field] as unknown[]).every((item) => typeof item === 'string')
  ));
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
export function toSceneAnalysis(
  vision: QwenVisionAnalysis,
  analysisMode: AnalysisMode = 'qwen',
): SceneAnalysis {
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
    analysisMode,
    spatialStructure: [...vision.spatialFeatures],
    poiKeywords,
    shootingMood,
    recommendationHint: analysisMode === 'fallback'
      ? '画面已完成基础分析，将根据亮度、色调与构图特征继续匹配摄影地点。'
      : summaryTags.length > 0
        ? `将根据 ${summaryTags.join('、')} 等真实画面特征匹配摄影地点。`
        : '已完成画面分析，将根据识别到的视觉特征匹配摄影地点。',
  };
}

function saveToStorage(analysis: SceneAnalysis): void {
  const json = JSON.stringify(analysis);
  sessionStorage.setItem('framescour_analysis', json);
  localStorage.setItem('framescour_analysis', json);
}
