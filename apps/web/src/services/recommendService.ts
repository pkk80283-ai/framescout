import type { SceneAnalysis, RecommendedSpot } from '../types';
import { hangzhouSpots } from '../data/hangzhouSpots';
import { calculateSpotScore, generateReasons, getMarkerSize } from '../utils/score';

const DEBUG = true;

// =============== Public API ===============

/**
 * Recommend spots based on scene analysis.
 * Uses the existing local scoring algorithm against the real Qwen tag mapping.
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
      console.warn(`[recommendService] ⚠️ Invalid finalScore for "${spot.name}", using 0`);
      score.finalScore = 0;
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

  // Always preserve the real score order; do not replace it with popularity fallback data.
  const result = scored.slice(0, 15);

  console.log(`[recommendService] Final result: ${result.length} spots`);
  console.log(`[recommendService] Score range: ${result[0]?.score.finalScore ?? 0} – ${result[result.length - 1]?.score.finalScore ?? 0}`);

  return result;
}

export { getMarkerSize };
