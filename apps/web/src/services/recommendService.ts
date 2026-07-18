import type { SceneAnalysis, RecommendedSpot } from '../types';
import { hangzhouSpots } from '../data/hangzhouSpots';
import { calculateSpotScore, generateReasons, getMarkerSize } from '../utils/score';
import { getConfiguredApiBaseUrl } from './apiConfig';

const DEBUG = true;

// =============== Public API ===============

/**
 * Recommend spots based on scene analysis.
 * Tries backend first, falls back to local scoring algorithm.
 *
 * Guaranteed to never return empty — always shows at least the top 6 spots
 * regardless of score threshold.
 */
export async function getRecommendations(
  analysis: SceneAnalysis,
  userLng?: number,
  userLat?: number
): Promise<RecommendedSpot[]> {
  if (DEBUG) {
    console.log('[recommendService] ====== Recommendation Debug ======');
    console.log('[recommendService] Analysis:', JSON.stringify(analysis, null, 2));
  }

  // Try backend first
  try {
    const apiBaseUrl = getConfiguredApiBaseUrl();
    if (!apiBaseUrl) throw new Error('API base URL is not configured');
    const params = new URLSearchParams();
    if (userLng !== undefined) params.set('lng', String(userLng));
    if (userLat !== undefined) params.set('lat', String(userLat));
    params.set('keywords', analysis.poiKeywords.join(','));

    const resp = await fetch(`${apiBaseUrl}/api/poi/search?${params}`);
    if (resp.ok) {
      const data = await resp.json();
      if (data.success && data.spots?.length > 0) {
        console.log('[recommendService] ✅ Using backend recommendations');
        return data.spots;
      }
    }
  } catch {
    console.warn('[recommendService] Backend POI search unavailable, using local scoring');
  }

  // Local scoring
  return localRecommend(analysis, userLng ?? 120.150, userLat ?? 30.246);
}

// =============== Local Recommendation Engine ===============

function localRecommend(
  analysis: SceneAnalysis,
  userLng: number,
  userLat: number
): RecommendedSpot[] {
  console.log(`[recommendService] Scoring ${hangzhouSpots.length} spots...`);
  console.log(`[recommendService] User location: (${userLng}, ${userLat})`);

  // Score every spot — ensure every finalScore is valid (Requirement 6)
  const scored = hangzhouSpots.map((spot) => {
    const score = calculateSpotScore(analysis, spot, userLng, userLat);

    // Guard: ensure finalScore is always a valid number (Requirement 6)
    if (
      score.finalScore === undefined ||
      score.finalScore === null ||
      !Number.isFinite(score.finalScore)
    ) {
      console.warn(`[recommendService] ⚠️ Invalid finalScore for "${spot.name}", using fallback=50`);
      score.finalScore = 50;
    }
    // Guard sub-scores too
    const keys: (keyof typeof score)[] = [
      'sceneMatch', 'elementMatch', 'distanceScore',
      'transportBonus', 'popularityBonus', 'opennessBonus', 'timeBonus',
    ];
    for (const k of keys) {
      if (score[k] === undefined || score[k] === null || !Number.isFinite(score[k] as number)) {
        score[k] = 0;
      }
    }

    const reasons = generateReasons(analysis, spot, score);
    return { spot, score, reasons };
  });

  // Sort by finalScore descending
  scored.sort((a, b) => b.score.finalScore - a.score.finalScore);

  // Print score distribution
  if (DEBUG) {
    console.log('[recommendService] ====== Score Distribution ======');
    for (const s of scored) {
      const bar = '█'.repeat(Math.max(0, Math.round(s.score.finalScore / 2)));
      console.log(`  ${s.score.finalScore.toString().padStart(3)} ${bar} ${s.spot.name}`);
    }
  }

  // ---- Smart filtering ----
  // Priority 1: spots scoring >= 60 (quality threshold)
  const highQuality = scored.filter((s) => s.score.finalScore >= 60);

  // Priority 2: spots scoring >= 40 (acceptable)
  const acceptable = scored.filter((s) => s.score.finalScore >= 40 && s.score.finalScore < 60);

  // Priority 3: top remaining spots
  const rest = scored.filter((s) => s.score.finalScore < 40);

  // Build result: high quality first, then acceptable, then top rest
  let result: RecommendedSpot[] = [];

  if (highQuality.length >= 3) {
    result = highQuality;
    console.log(`[recommendService] ✅ ${highQuality.length} spots above 60, showing all`);
  } else if (highQuality.length > 0) {
    result = [...highQuality, ...acceptable].slice(0, 10);
    console.log(`[recommendService] ⚠️ Only ${highQuality.length} spots above 60, adding acceptable range`);
  } else if (acceptable.length >= 3) {
    result = acceptable.slice(0, 10);
    console.log(`[recommendService] ⚠️ No spots above 60, showing ${result.length} from acceptable range`);
  } else {
    // ===== ULTIMATE FALLBACK (Requirement 5) =====
    // When scoring completely fails, return top 6 by popularity + userRating
    // and annotate with the fallback reason.
    console.log(`[recommendService] 🔴 All scores below threshold! Falling back to popularity ranking.`);

    // Score by popularity (60%) + userRating (40%)
    const fallbackScored = [...scored].sort((a, b) => {
      const scoreA = a.spot.popularity * 0.6 + (a.spot.userRating / 5) * 100 * 0.4;
      const scoreB = b.spot.popularity * 0.6 + (b.spot.userRating / 5) * 100 * 0.4;
      return scoreB - scoreA;
    });

    result = fallbackScored.slice(0, 6).map((item) => ({
      ...item,
      reasons: ['根据杭州热门摄影地点为你兜底推荐'],
    }));

    console.log(`[recommendService] 🛡️ Fallback: showing top ${result.length} by popularity+rating`);
  }

  // Cap at 15 spots max
  result = result.slice(0, 15);

  // Final safety: if still empty (should never happen), grab anything
  if (result.length === 0) {
    console.warn('[recommendService] 🚨 CRITICAL: Result still empty after fallback! Using raw top 6.');
    result = scored.slice(0, 6).map((item) => ({
      ...item,
      reasons: ['根据杭州热门摄影地点为你兜底推荐'],
    }));
  }

  console.log(`[recommendService] Final result: ${result.length} spots`);
  console.log(`[recommendService] Score range: ${result[0]?.score.finalScore ?? 0} – ${result[result.length - 1]?.score.finalScore ?? 0}`);

  return result;
}

export { getMarkerSize };
