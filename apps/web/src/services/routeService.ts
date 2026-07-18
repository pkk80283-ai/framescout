import type { RouteOption, MultiStopRoute, RecommendedSpot } from '../types';
import { buildApiUrl } from './apiConfig';

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function hydrateBackendMultiRoute(
  value: unknown,
  requestedSpots: RecommendedSpot[],
): MultiStopRoute | null {
  if (!isRecord(value)) return null;

  const { orderedSpots, totalDuration, totalDistance, segments } = value;
  if (
    !Array.isArray(orderedSpots) ||
    orderedSpots.length !== requestedSpots.length ||
    !isFiniteNumber(totalDuration) ||
    totalDuration < 0 ||
    !isFiniteNumber(totalDistance) ||
    totalDistance < 0 ||
    !Array.isArray(segments) ||
    segments.length !== Math.max(0, orderedSpots.length - 1)
  ) {
    return null;
  }

  const spotsById = new Map(requestedSpots.map((item) => [item.spot.id, item]));
  const seenIds = new Set<string>();
  const hydratedSpots: MultiStopRoute['orderedSpots'] = [];

  for (const orderedSpot of orderedSpots) {
    if (
      !isRecord(orderedSpot) ||
      typeof orderedSpot.id !== 'string' ||
      typeof orderedSpot.name !== 'string' ||
      !isFiniteNumber(orderedSpot.lng) ||
      !isFiniteNumber(orderedSpot.lat) ||
      seenIds.has(orderedSpot.id)
    ) {
      return null;
    }

    const original = spotsById.get(orderedSpot.id);
    if (!original) return null;

    seenIds.add(orderedSpot.id);
    hydratedSpots.push({ spot: original.spot, score: original.score });
  }

  const hydratedSegments: MultiStopRoute['segments'] = [];
  for (const segment of segments) {
    if (
      !isRecord(segment) ||
      typeof segment.from !== 'string' ||
      typeof segment.to !== 'string' ||
      typeof segment.mode !== 'string' ||
      !isFiniteNumber(segment.duration) ||
      segment.duration < 0 ||
      !isFiniteNumber(segment.distance) ||
      segment.distance < 0
    ) {
      return null;
    }

    hydratedSegments.push({
      from: segment.from,
      to: segment.to,
      mode: segment.mode,
      duration: segment.duration,
      distance: segment.distance,
    });
  }

  return {
    orderedSpots: hydratedSpots,
    totalDuration,
    totalDistance,
    segments: hydratedSegments,
  };
}

// =============== Public API ===============

/**
 * Get route options from a user location to a spot.
 * Tries backend first, falls back to rich mock data.
 */
export async function getRouteToSpot(
  spotLng: number,
  spotLat: number,
  userLng: number = 120.1638,
  userLat: number = 30.2492
): Promise<RouteOption[]> {
  try {
    const params = new URLSearchParams({
      origin: `${userLng},${userLat}`,
      destination: `${spotLng},${spotLat}`,
    });
    const resp = await fetch(`${buildApiUrl('/api/route')}?${params}`);
    if (resp.ok) {
      const data = await resp.json();
      if (data.success && data.routes) return data.routes;
    }
  } catch {
    console.warn('Backend route unavailable, using mock data');
  }
  return generateMockRoutes(spotLng, spotLat, userLng, userLat);
}

/**
 * Get multi-stop route plan for a 2-hour scouting trip.
 * Uses greedy nearest-neighbor to order spots optimally.
 */
export async function getMultiStopRoute(
  spots: RecommendedSpot[],
  userLng: number = 120.1638,
  userLat: number = 30.2492
): Promise<MultiStopRoute> {
  try {
    const resp = await fetch(buildApiUrl('/api/route/multi'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        spots: spots.map((s) => ({
          id: s.spot.id,
          lng: s.spot.lng,
          lat: s.spot.lat,
          name: s.spot.name,
        })),
        startLng: userLng,
        startLat: userLat,
        duration: 7200,
      }),
    });
    if (resp.ok) {
      const data: unknown = await resp.json();
      if (isRecord(data) && data.success === true) {
        const route = hydrateBackendMultiRoute(data.route, spots);
        if (route) return route;
      }
    }
  } catch {
    console.warn('Backend multi-route unavailable, using mock data');
  }
  return generateMockMultiRoute(spots, userLng, userLat);
}

/**
 * Generate URI to open AMap native app or web fallback for navigation.
 */
export function generateAmapNavUri(
  destLng: number,
  destLat: number,
  destName: string,
  mode: 'walking' | 'transit' | 'driving' = 'driving'
): string {
  const modeMap = { walking: 'walk', transit: 'transit', driving: 'car' };
  const encodedName = encodeURIComponent(destName);
  // Works on mobile (opens AMap app) and desktop (opens web)
  return `https://uri.amap.com/navigation?to=${destLng},${destLat},${encodedName}&mode=${modeMap[mode]}&callnative=1`;
}

/**
 * Save route plan to localStorage.
 */
export function saveRoutePlan(key: string, data: unknown): void {
  const plans = JSON.parse(localStorage.getItem('framescour_routes') || '{}');
  plans[key] = { savedAt: new Date().toISOString(), data };
  localStorage.setItem('framescour_routes', JSON.stringify(plans));
}

/**
 * Load saved route plans from localStorage.
 */
export function loadRoutePlans(): Record<string, { savedAt: string; data: unknown }> {
  return JSON.parse(localStorage.getItem('framescour_routes') || '{}');
}

// =============== Mock Generators ===============

function haversineM(lng1: number, lat1: number, lng2: number, lat2: number): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function generateMockRoutes(
  spotLng: number,
  spotLat: number,
  userLng: number,
  userLat: number
): RouteOption[] {
  const distM = haversineM(spotLng, spotLat, userLng, userLat);
  const distKm = distM / 1000;

  // Walking: ~5 km/h average
  const walkMin = Math.round(distKm * 12);
  // Transit: ~20 km/h average (including wait/transfer)
  const transitMin = Math.round(distKm * 3 + 8);
  // Driving: ~30 km/h average in city
  const driveMin = Math.round(distKm * 2 + 5);

  return [
    {
      mode: 'walking',
      duration: Math.max(walkMin * 60, 180),
      distance: Math.round(distM),
      steps: generateWalkingSteps(distKm),
    },
    {
      mode: 'transit',
      duration: Math.max(transitMin * 60, 300),
      distance: Math.round(distM * 1.3),
      steps: generateTransitSteps(distKm),
      cost: Math.round(Math.max(distKm * 2, 2)),
    },
    {
      mode: 'driving',
      duration: Math.max(driveMin * 60, 120),
      distance: Math.round(distM * 1.5),
      steps: generateDrivingSteps(distKm),
      cost: Math.round(Math.max(distKm * 3 + 11, 13)),
    },
  ];
}

function generateWalkingSteps(distKm: number) {
  if (distKm < 1) {
    return [
      { instruction: '从当前位置出发，沿道路步行', duration: Math.round(distKm * 360) },
      { instruction: '到达目的地', duration: Math.round(distKm * 360) },
    ];
  }
  return [
    { instruction: '从当前位置出发，沿主路步行', duration: Math.round(distKm * 240) },
    { instruction: '途经路口，继续直行', duration: Math.round(distKm * 200) },
    { instruction: '接近目的地，沿指示方向步行', duration: Math.round(distKm * 180) },
    { instruction: '到达目的地', duration: Math.round(distKm * 100) },
  ];
}

function generateTransitSteps(distKm: number) {
  if (distKm < 2) {
    return [
      { instruction: '步行至最近公交站（约300m）', duration: 240 },
      { instruction: '乘坐公交车，约2站', duration: Math.round(distKm * 90) },
      { instruction: '下车后步行至目的地', duration: 180 },
    ];
  }
  if (distKm < 5) {
    return [
      { instruction: '步行至最近地铁站（约500m）', duration: 360 },
      { instruction: '乘坐地铁，途经2-3站', duration: Math.round(distKm * 60) },
      { instruction: '出站后步行至目的地（约400m）', duration: 300 },
    ];
  }
  return [
    { instruction: '步行/骑行至最近地铁站', duration: 420 },
    { instruction: '乘坐地铁，途经3-5站', duration: Math.round(distKm * 50) },
    { instruction: '换乘公交或步行至目的地', duration: 360 },
  ];
}

function generateDrivingSteps(distKm: number) {
  if (distKm < 3) {
    return [
      { instruction: '出发，沿主路行驶', duration: Math.round(distKm * 60) },
      { instruction: '到达目的地附近，寻找停车位', duration: 120 },
    ];
  }
  return [
    { instruction: '出发，驶入主路', duration: Math.round(distKm * 40) },
    { instruction: '沿主干道行驶', duration: Math.round(distKm * 30) },
    { instruction: '接近目的地，注意路口转向', duration: Math.round(distKm * 20) },
    { instruction: '到达目的地附近停车场', duration: 120 },
  ];
}

// =============== Multi-stop Route (Greedy Nearest-Neighbor) ===============

function generateMockMultiRoute(
  spots: RecommendedSpot[],
  startLng: number,
  startLat: number
): MultiStopRoute {
  const ordered = greedyOrder(spots, startLng, startLat);

  const segments: MultiStopRoute['segments'] = [];
  let totalDuration = 0;
  let totalDistance = 0;

  for (let i = 1; i < ordered.length; i++) {
    const from = ordered[i - 1];
    const to = ordered[i];
    const distM = haversineM(from.spot.lng, from.spot.lat, to.spot.lng, to.spot.lat);
    const distKm = distM / 1000;

    // Choose best mode based on distance
    let mode: string;
    let duration: number;
    if (distKm < 0.8) {
      mode = '步行';
      duration = Math.round(distKm * 720);
    } else if (distKm < 4) {
      mode = '公交';
      duration = Math.round(distKm * 180 + 300);
    } else {
      mode = '驾车';
      duration = Math.round(distKm * 120 + 180);
    }

    segments.push({
      from: from.spot.name,
      to: to.spot.name,
      mode,
      duration,
      distance: Math.round(distM),
    });

    totalDuration += duration;
    totalDistance += distM;
  }

  // Add ~15min per spot for shooting time
  const shootingTime = ordered.length * 900;
  totalDuration += shootingTime;

  return {
    orderedSpots: ordered.map((s) => ({ spot: s.spot, score: s.score })),
    totalDuration,
    totalDistance,
    segments,
  };
}

/**
 * Greedy nearest-neighbor: start from user location, repeatedly visit the
 * nearest unvisited spot. Produces a reasonable route without solving TSP.
 */
function greedyOrder(
  spots: RecommendedSpot[],
  startLng: number,
  startLat: number
): RecommendedSpot[] {
  const remaining = [...spots];
  const ordered: RecommendedSpot[] = [];
  let currentLng = startLng;
  let currentLat = startLat;

  while (remaining.length > 0) {
    // Find nearest remaining spot
    let nearestIdx = 0;
    let nearestDist = Infinity;
    for (let i = 0; i < remaining.length; i++) {
      const d = haversineM(currentLng, currentLat, remaining[i].spot.lng, remaining[i].spot.lat);
      if (d < nearestDist) {
        nearestDist = d;
        nearestIdx = i;
      }
    }

    const next = remaining.splice(nearestIdx, 1)[0];
    ordered.push(next);
    currentLng = next.spot.lng;
    currentLat = next.spot.lat;
  }

  return ordered;
}

export { haversineM };
