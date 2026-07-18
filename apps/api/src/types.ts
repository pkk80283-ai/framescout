export type SceneCategory = 'auto' | 'lake' | 'forest' | 'city' | 'architecture' | 'indoor';

export interface SceneAnalysis {
  sceneTypes: string[];
  backgroundElements: string[];
  spatialStructure: string[];
  poiKeywords: string[];
  shootingMood: string[];
  recommendationHint: string;
}

export interface AnalyzeResponse {
  success: boolean;
  analysis: SceneAnalysis;
}

export interface SpotData {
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
  popularity: number;
  openness: number;
  transportScore: number;
  userRating: number;
  bestTime: string;
  suitableFor: string[];
  description: string;
}

export interface SpotScore {
  sceneMatch: number;
  elementMatch: number;
  distanceScore: number;
  transportBonus: number;
  popularityBonus: number;
  opennessBonus: number;
  timeBonus: number;
  finalScore: number;
}

export interface RecommendedSpot {
  spot: SpotData;
  score: SpotScore;
  reasons: string[];
}

export interface RouteStep {
  instruction: string;
  duration: number;
  distance?: number;
}

export interface RouteOption {
  mode: 'walking' | 'transit' | 'driving';
  duration: number;
  distance: number;
  steps: RouteStep[];
  cost?: number;
}
