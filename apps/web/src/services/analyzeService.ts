import type { SceneAnalysis, SceneCategory } from '../types';
import { compressImagesForAnalysis } from '../utils/compressImages';
import { getConfiguredApiBaseUrl } from './apiConfig';

// =============== Public API ===============

export type AnalysisProgress = {
  step: number;
  label: string;
  partial?: Partial<SceneAnalysis>;
};

export class AnalysisConfigurationError extends Error {
  constructor() {
    super('VITE_API_BASE_URL is not configured');
    this.name = 'AnalysisConfigurationError';
  }
}

export class AnalysisCompressionError extends Error {
  public readonly cause?: unknown;

  constructor(cause?: unknown) {
    super('Image compression failed');
    this.name = 'AnalysisCompressionError';
    this.cause = cause;
  }
}

/**
 * Analyze uploaded images via the backend API.
 *
 * @param files        - 1-9 image files
 * @param onProgress   - Optional callback for progressive step updates
 * @returns SceneAnalysis with the new 6-field structure
 */
export async function analyzeImages(
  files: File[],
  sceneCategory: SceneCategory,
  onProgress?: (p: AnalysisProgress) => void
): Promise<SceneAnalysis> {
  if (files.length < 1 || files.length > 9) {
    throw new Error('Analyze requires 1-9 images');
  }

  const apiBaseUrl = getConfiguredApiBaseUrl();
  if (!apiBaseUrl) {
    throw new AnalysisConfigurationError();
  }

  let uploadFiles: File[];
  try {
    uploadFiles = await compressImagesForAnalysis(files);
  } catch (error) {
    throw new AnalysisCompressionError(error);
  }

  const formData = new FormData();
  uploadFiles.forEach((file) => formData.append('images', file, file.name));
  formData.append('sceneCategory', sceneCategory);

  const response = await fetch(`${apiBaseUrl}/api/analyze`, {
    method: 'POST',
    body: formData,
  });
  if (!response.ok) throw new Error(`Analyze request failed with ${response.status}`);

  const data: unknown = await response.json();
  if (!isAnalyzeResponse(data)) throw new Error('Analyze response is invalid');

  saveToStorage(data.analysis);
  await simulateProgress(data.analysis, onProgress);
  return data.analysis;
}

// =============== Internal ===============

function isAnalyzeResponse(value: unknown): value is { success: true; analysis: SceneAnalysis } {
  if (typeof value !== 'object' || value === null) return false;
  const response = value as Record<string, unknown>;
  if (response.success !== true || typeof response.analysis !== 'object' || response.analysis === null) return false;

  const analysis = response.analysis as Record<string, unknown>;
  return Array.isArray(analysis.sceneTypes) &&
    Array.isArray(analysis.backgroundElements) &&
    Array.isArray(analysis.spatialStructure) &&
    Array.isArray(analysis.poiKeywords) &&
    Array.isArray(analysis.shootingMood) &&
    typeof analysis.recommendationHint === 'string';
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
