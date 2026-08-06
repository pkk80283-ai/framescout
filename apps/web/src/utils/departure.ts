import type { HangzhouSpot, SceneAnalysis } from '../types';
import { expandTag, haversineDistance } from './score';

const DEFAULT_USER_LNG = 120.1638;
const DEFAULT_USER_LAT = 30.2492;

const ANALYSIS_TAG_KEYS: (keyof Pick<
  SceneAnalysis,
  | 'sceneTypes'
  | 'backgroundElements'
  | 'architecture'
  | 'terrain'
  | 'vegetation'
  | 'lighting'
  | 'colorTone'
  | 'spatialFeatures'
  | 'recommendedStyles'
>)[] = [
  'backgroundElements',
  'spatialFeatures',
  'colorTone',
  'sceneTypes',
  'vegetation',
  'lighting',
  'architecture',
  'terrain',
  'recommendedStyles',
];

function areRelated(left: string, right: string): boolean {
  const a = left.trim().toLowerCase();
  const b = right.trim().toLowerCase();
  if (!a || !b) return false;
  if (a.includes(b) || b.includes(a)) return true;

  const expandedA = expandTag(a);
  const expandedB = expandTag(b);
  return [...expandedA].some((tag) => expandedB.has(tag));
}

export function getDepartureDistance(spot: HangzhouSpot): number {
  return Math.round(haversineDistance(spot.lng, spot.lat, DEFAULT_USER_LNG, DEFAULT_USER_LAT));
}

export function estimateTravelMinutes(distanceMeters: number): number {
  const cityDrivingMinutes = (distanceMeters / 1000 / 20) * 60 + 5;
  return Math.max(10, Math.ceil(cityDrivingMinutes / 5) * 5);
}

export function buildDepartureMatchTags(
  analysis: SceneAnalysis | null,
  spot: HangzhouSpot,
): string[] {
  const spotTags = [
    ...spot.backgroundElements,
    ...spot.spatialFeatures,
    ...spot.sceneTypes,
    ...spot.suitableFor,
  ];
  const analysisTags = analysis
    ? ANALYSIS_TAG_KEYS.flatMap((key) => analysis[key])
    : [];

  const matched = analysisTags.filter((tag) =>
    spotTags.some((spotTag) => areRelated(tag, spotTag)),
  );
  const ordered = [...matched, ...spot.backgroundElements, ...spot.spatialFeatures, ...spot.sceneTypes];

  return ordered
    .map((tag) => tag.trim())
    .filter((tag, index, tags) => tag.length > 0 && tags.indexOf(tag) === index)
    .slice(0, 5);
}
