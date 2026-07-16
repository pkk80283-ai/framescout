import { Router, Request, Response } from 'express';

const router = Router();

/**
 * GET /api/route
 * Plan a route from origin to destination.
 * Returns mock data when AMAP_WEB_KEY is not configured;
 * calls AMap Direction API when the key is present.
 */
router.get('/', async (req: Request, res: Response) => {
  const { origin, destination } = req.query;

  if (!origin || !destination) {
    res.status(400).json({
      success: false,
      error: '请提供 origin 和 destination 参数 (格式: lng,lat)',
    });
    return;
  }

  const [origLng, origLat] = String(origin).split(',').map(Number);
  const [destLng, destLat] = String(destination).split(',').map(Number);

  if (isNaN(origLng) || isNaN(origLat) || isNaN(destLng) || isNaN(destLat)) {
    res.status(400).json({
      success: false,
      error: '坐标格式错误，请使用 lng,lat 格式',
    });
    return;
  }

  // Try real AMap API first
  try {
    const { getRoute } = await import('../services/amapWebService');
    const realRoute = await getRoute(origin as string, destination as string, 'driving');
    if (realRoute) {
      // TODO: parse AMap response into standard format when key is configured
      console.log('[route] AMap real route data received');
    }
  } catch {
    // Fall through to mock
  }

  // Generate mock routes
  const distKm = haversineDistance(origLng, origLat, destLng, destLat) / 1000;

  const routes = [
    buildWalkingRoute(distKm),
    buildTransitRoute(distKm),
    buildDrivingRoute(distKm),
  ];

  res.json({ success: true, routes });
});

/**
 * POST /api/route/multi
 * Plan a multi-stop scouting route.
 * Uses greedy nearest-neighbor for stop ordering.
 */
router.post('/multi', async (req: Request, res: Response) => {
  const { spots, startLng, startLat } = req.body;

  if (!spots || !Array.isArray(spots) || spots.length < 2) {
    res.status(400).json({
      success: false,
      error: '请提供至少 2 个地点',
    });
    return;
  }

  if (spots.length > 5) {
    res.status(400).json({
      success: false,
      error: '最多支持 5 个地点（2 小时行程限制）',
    });
    return;
  }

  const userLng = Number(startLng) || 120.1638;
  const userLat = Number(startLat) || 30.2492;

  // Greedy nearest-neighbor ordering
  const ordered = greedyOrder(spots, userLng, userLat);

  // Build segments
  const segments = [];
  let totalDuration = 0;
  let totalDistance = 0;

  for (let i = 1; i < ordered.length; i++) {
    const from = ordered[i - 1];
    const to = ordered[i];
    const distM = haversineDistance(from.lng, from.lat, to.lng, to.lat);
    const distKm = distM / 1000;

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
      from: from.name,
      to: to.name,
      mode,
      duration,
      distance: Math.round(distM),
    });

    totalDuration += duration;
    totalDistance += distM;
  }

  // Add shooting time per spot (~15 min each)
  totalDuration += ordered.length * 900;

  res.json({
    success: true,
    route: {
      orderedSpots: ordered,
      totalDuration: Math.round(totalDuration),
      totalDistance: Math.round(totalDistance),
      segments,
    },
  });
});

// =============== Helpers ===============

function haversineDistance(
  lng1: number, lat1: number,
  lng2: number, lat2: number
): number {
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

function greedyOrder(
  spots: { lng: number; lat: number; name: string }[],
  startLng: number,
  startLat: number
) {
  const remaining = [...spots];
  const ordered: typeof spots = [];
  let curLng = startLng;
  let curLat = startLat;

  while (remaining.length > 0) {
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < remaining.length; i++) {
      const d = haversineDistance(curLng, curLat, remaining[i].lng, remaining[i].lat);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    const next = remaining.splice(bestIdx, 1)[0];
    ordered.push(next);
    curLng = next.lng;
    curLat = next.lat;
  }

  return ordered;
}

// =============== Route builders ===============

function buildWalkingRoute(distKm: number) {
  const duration = Math.max(Math.round(distKm * 720), 180);
  const distance = Math.round(distKm * 1000);

  const steps = [];
  if (distKm < 0.5) {
    steps.push({ instruction: '从当前位置出发，步行前往', duration: Math.round(duration * 0.5) });
    steps.push({ instruction: '到达目的地', duration: Math.round(duration * 0.5) });
  } else if (distKm < 2) {
    steps.push({ instruction: '沿主路步行，注意行人道', duration: Math.round(duration * 0.3) });
    steps.push({ instruction: '直行通过主要路口', duration: Math.round(duration * 0.3) });
    steps.push({ instruction: '接近目的地，步行约200米', duration: Math.round(duration * 0.25) });
    steps.push({ instruction: '到达目的地', duration: Math.round(duration * 0.15) });
  } else {
    steps.push({ instruction: '从起点出发，沿主路步行', duration: Math.round(duration * 0.25) });
    steps.push({ instruction: '途经商业区/居民区，注意路口', duration: Math.round(duration * 0.25) });
    steps.push({ instruction: '继续沿路步行，接近目的地', duration: Math.round(duration * 0.3) });
    steps.push({ instruction: '到达目的地', duration: Math.round(duration * 0.2) });
  }

  return { mode: 'walking' as const, duration, distance, steps };
}

function buildTransitRoute(distKm: number) {
  const duration = Math.max(Math.round(distKm * 180 + 300), 300);
  const distance = Math.round(distKm * 1300);

  const steps = [];
  if (distKm < 2) {
    steps.push({ instruction: '步行至最近公交站（约300m）', duration: 240 });
    steps.push({ instruction: '乘坐公交车，约1-2站', duration: Math.round(distKm * 90 + 60) });
    steps.push({ instruction: '下车后步行至目的地', duration: 180 });
  } else if (distKm < 5) {
    steps.push({ instruction: '步行至最近地铁站（约500m）', duration: 360 });
    steps.push({ instruction: '乘坐地铁，途经2-3站', duration: Math.round(distKm * 60 + 120) });
    steps.push({ instruction: '出站后步行至目的地（约400m）', duration: 300 });
  } else {
    steps.push({ instruction: '步行/骑行至最近地铁站', duration: 420 });
    steps.push({ instruction: '乘坐地铁，可能需换乘1次', duration: Math.round(distKm * 50 + 180) });
    steps.push({ instruction: '出站后步行或换乘公交至目的地', duration: 360 });
  }

  return {
    mode: 'transit' as const,
    duration,
    distance,
    steps,
    cost: Math.round(Math.max(distKm * 2, 2)),
  };
}

function buildDrivingRoute(distKm: number) {
  const duration = Math.max(Math.round(distKm * 120 + 180), 120);
  const distance = Math.round(distKm * 1500);

  const steps = [];
  if (distKm < 3) {
    steps.push({ instruction: '出发，驶入主路', duration: Math.round(duration * 0.4) });
    steps.push({ instruction: '沿主路行驶至目的地附近', duration: Math.round(duration * 0.3) });
    steps.push({ instruction: '到达目的地，寻找停车位', duration: Math.round(duration * 0.3) });
  } else {
    steps.push({ instruction: '出发，驶入最近主干道', duration: Math.round(duration * 0.2) });
    steps.push({ instruction: '沿主干道行驶', duration: Math.round(duration * 0.3) });
    steps.push({ instruction: '接近目的地，注意导航提示转弯', duration: Math.round(duration * 0.3) });
    steps.push({ instruction: '到达目的地附近停车场', duration: Math.round(duration * 0.2) });
  }

  return {
    mode: 'driving' as const,
    duration,
    distance,
    steps,
    cost: Math.round(Math.max(distKm * 3 + 11, 13)),
  };
}

export default router;
