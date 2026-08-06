// ---- 场景分析 ----
export type SceneCategory = 'auto' | 'lake' | 'forest' | 'city' | 'architecture' | 'indoor';
export type AnalysisMode = 'qwen' | 'fallback';

export interface QwenVisionAnalysis {
  sceneTypes: string[];
  backgroundElements: string[];
  architecture: string[];
  terrain: string[];
  vegetation: string[];
  lighting: string[];
  colorTone: string[];
  spatialFeatures: string[];
  recommendedStyles: string[];
  confidence: number;
}

/**
 * 千问视觉结果转换为现有地点匹配器所需的兼容结构。
 * 原始九组标签保留在对象中，旧字段则由这些真实标签确定性派生。
 */
export interface SceneAnalysis extends QwenVisionAnalysis {
  analysisMode: AnalysisMode;
  spatialStructure: string[];
  poiKeywords: string[];
  shootingMood: string[];
  recommendationHint: string;
}

// ---- 地点数据 ----
export interface HangzhouSpot {
  id: string;
  name: string;
  address: string;
  lng: number;
  lat: number;
  sceneTypes: string[];
  backgroundElements: string[];
  spatialFeatures: string[];
  photos: string[];
  sampleWorks: string[];
  popularity: number;       // 0-100
  openness: number;          // 0-100
  transportScore: number;    // 0-100
  userRating: number;        // 0-5
  bestTime: string;
  entrance?: string;
  shootingSpot?: string;
  crowdTip?: string;
  suitableFor: string[];
  description: string;
}

// ---- 推荐结果 ----
export interface SpotScore {
  sceneMatch: number;        // 0-1
  elementMatch: number;      // 0-1
  distanceScore: number;     // 0-1
  transportBonus: number;    // 0-1
  popularityBonus: number;   // 0-1
  opennessBonus: number;     // 0-1
  timeBonus: number;         // 0-1
  finalScore: number;        // 0-100
}

export interface RecommendedSpot {
  spot: HangzhouSpot;
  score: SpotScore;
  reasons: string[];
}

export type MarkerSize = 'lg' | 'md' | 'sm' | 'hidden';

// ---- 路线规划 ----
export interface RouteStep {
  instruction: string;
  duration: number;          // 秒
  distance?: number;         // 米
}

export interface RouteOption {
  mode: 'walking' | 'transit' | 'driving';
  duration: number;
  distance: number;
  steps: RouteStep[];
  cost?: number;
}

export interface MultiStopRoute {
  orderedSpots: { spot: HangzhouSpot; score: SpotScore }[];
  totalDuration: number;
  totalDistance: number;
  segments: {
    from: string;
    to: string;
    mode: string;
    duration: number;
    distance: number;
  }[];
}

// ---- API 响应 ----
export interface AnalyzeResponse {
  success: true;
  model: string;
  analysis: QwenVisionAnalysis;
}

export interface RecommendResponse {
  success: boolean;
  spots: RecommendedSpot[];
  userLng?: number;
  userLat?: number;
}

export interface RouteResponse {
  success: boolean;
  routes: RouteOption[];
}

export interface MultiRouteResponse {
  success: boolean;
  route: MultiStopRoute;
}

// ---- 上传状态 ----
export interface UploadState {
  files: File[];
  previews: string[];
  isAnalyzing: boolean;
  analysis: SceneAnalysis | null;
  error: string | null;
}
