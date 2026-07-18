import type { SceneAnalysis, HangzhouSpot, SpotScore } from '../types';

// =============== Debug flag ===============
const DEBUG = true;
function debug(label: string, data: unknown) {
  if (DEBUG) console.log(`[score:debug] ${label}`, data);
}

// =============== Tag Normalization (Requirement 1) ===============

/**
 * Maps raw tags to canonical concepts.
 * e.g. "湖水", "水面", "水边" all → "水体"
 *
 * This is the core fix: AI outputs "湖面" and spot data has "水面" —
 * both normalize to "水体" and thus match.
 */
const NORMALIZE_MAP: Record<string, string> = {
  // ── 水体 ──
  '湖水': '水体', '湖面': '水体', '水面': '水体', '水边': '水体', '临水': '水体',
  '江边': '水体', '河边': '水体', '水景': '水体', '荷塘': '水体', '湿地': '水体',
  '溪流': '水体', '运河': '水体', '江景': '水体', '池塘': '水体', '开阔水面': '水体',
  '水岸线': '水体', '水面倒影': '水体', '水岸倒影': '水体', '湖面倒影': '水体',
  '水岸夜景': '水体', '水岸': '水体',

  // ── 植物 ──
  '树枝': '植物', '柳树': '植物', '梧桐树': '植物', '树影': '植物', '树林': '植物',
  '枝叶': '植物', '垂柳': '植物', '桃树': '植物', '枫树': '植物', '水杉': '植物',
  '古树': '植物', '樱花': '植物', '桂花树': '植物', '柿子树': '植物', '竹林': '植物',
  '草坪': '植物', '绿植': '植物', '芦苇': '植物', '花卉': '植物', '郁金香': '植物',
  '荷花': '植物', '各种植被': '植物', '密林': '植物', '茶园': '植物', '茶园梯田': '植物',
  '森林': '植物', '花田': '植物', '杨柳': '植物', '桂花林': '植物',

  // ── 船只 ──
  '船': '船只', '游船': '船只', '小船': '船只', '摇橹船': '船只',

  // ── 远景 ──
  '远山': '远景', '山体': '远景', '山影': '远景', '小岛': '远景', '湖心岛': '远景',
  '山景': '远景', '山峦起伏': '远景', '天际线': '远景', '城市天际线': '远景',
  '广阔天空': '远景', '开阔远景': '远景', '开阔空间': '远景',

  // ── 街道 ──
  '街巷': '街道', '道路': '街道', '步道': '街道', '步行街': '街道', '石板路': '街道',
  '跑道': '街道', '街道纵深': '街道', '纵深道路': '街道', '线性透视': '街道',
  '城市步道': '街道', '长廊': '街道', '林荫道': '街道', '梧桐大道': '街道',
  '樱花大道': '街道',

  // ── 建筑 ──
  '古建筑': '建筑', '复古建筑': '建筑', '白墙': '建筑', '院墙': '建筑', '老房子': '建筑',
  '白墙黛瓦': '建筑', '现代建筑': '建筑', '民国建筑': '建筑', '亭台': '建筑',
  '拱桥': '建筑', '石桥': '建筑', '回廊': '建筑', '桥梁': '建筑', '断桥': '建筑',
  '铁艺': '建筑', '红砖墙': '建筑', '石墙': '建筑', '木门窗': '建筑', '廊道': '建筑',
  '拱门': '建筑', '青砖': '建筑', '假山': '建筑', '寺庙建筑': '建筑', '明清建筑': '建筑',
  '画廊橱窗': '建筑', '橱窗': '建筑', '雕塑': '建筑', '现代建筑群': '建筑',
  '白色建筑': '建筑', '几何结构': '建筑', '风车': '建筑', '清水混凝土': '建筑',
  '招牌': '建筑', '红灯笼': '建筑', '村舍': '建筑', '白墙民居': '建筑',
  '老建筑': '建筑',

  // ── 公园 ──
  '公园': '公园', '园林': '公园', '绿地': '公园', '自然园林': '公园', '古典园林': '公园',
  '花园': '公园', '植物园': '公园',

  // ── 人像 ──
  '人像': '人像', '约拍': '人像', '人物': '人像', '模特': '人像', '水边人像': '人像',

  // ── 夜景/灯光 ──
  '城市夜景': '夜景', '灯光': '夜景', '霓虹灯': '夜景', '灯光秀': '夜景',
  '夜景灯光': '夜景', '城市灯光': '夜景',

  // ── 城市 ──
  '城市景观': '城市', '城市街景': '城市', '商业街区': '城市', '商业街': '城市',

  // ── 艺术/文化 ──
  '历史文化': '文化', '艺术街区': '文化', '艺术空间': '文化', '文化空间': '文化',
  '博物馆区': '文化', '博物馆': '文化',
};

/**
 * Synonym expansion: some terms are interchangeable even when their
 * normalized forms differ.
 */
const SYNONYM_MAP: Record<string, string[]> = {
  '湖边': ['水岸', '湖滨', '临水', '西湖水岸'],
  '水岸': ['湖边', '湖滨', '临水'],
  '湖滨': ['湖边', '水岸', '西湖'],
  '自然风景': ['自然', '风光', '山水', '自然'],
  '日系': ['清新', '柔和', '自然光', '小清新'],
  '复古': ['民国风', '胶片感', '复古街道'],
  '安静': ['清冷', '禅意', '静谧'],
  '茶园': ['龙井', '茶文化', '田园'],
  '古风': ['汉服', '新中式', '古装'],
  '城市': ['都市', '现代', '繁华'],
  '清新': ['日系', '自然', '干净'],
  '人文': ['纪实', '街拍', '生活'],
  '文艺': ['艺术', '文艺写真', '咖啡探店'],
  '电影感': ['氛围感', '故事感', '情绪'],
  '禅意': ['安静', '清冷', '东方美学'],
  '森系': ['自然', '森林', '清新'],
};

// =============== Tag Expansion (Requirement 2) ===============

/**
 * Expand a single tag into a set containing:
 *   - the original tag
 *   - its normalized canonical form (if any)
 *   - synonyms (if any)
 */
export function expandTag(tag: string): Set<string> {
  const result = new Set<string>();
  const trimmed = tag.trim();
  if (!trimmed) return result;

  result.add(trimmed);                    // original

  const norm = NORMALIZE_MAP[trimmed];
  if (norm) result.add(norm);            // normalized

  const syns = SYNONYM_MAP[trimmed];
  if (syns) syns.forEach((s) => result.add(s)); // synonyms

  return result;
}

/**
 * Expand an array of tags into a flat array of all expanded forms.
 */
function expandTags(tags: string[]): string[] {
  const result = new Set<string>();
  for (const t of tags) {
    const expanded = expandTag(t);
    expanded.forEach((e) => {
      // Only add if it's a "real" word (skip single-char placeholders)
      if (e.length >= 1) result.add(e);
    });
  }
  return [...result];
}

// =============== Chinese Term Matching ===============

/**
 * Check if two Chinese terms are semantically related.
 * Uses progressive strategies:
 *   1. Expanded set intersection (normalization + synonyms)
 *   2. Exact match after lowercase
 *   3. One contains the other as substring
 *   4. Significant character overlap (>= 50% of shorter term's chars)
 */
function termsMatch(a: string, b: string): boolean {
  const sa = a.toLowerCase().trim();
  const sb = b.toLowerCase().trim();
  if (!sa || !sb) return false;

  // Strategy 1: expanded set intersection
  const expandedA = expandTag(sa);
  const expandedB = expandTag(sb);
  for (const ta of expandedA) {
    if (expandedB.has(ta)) return true;
  }

  // Strategy 2: exact match
  if (sa === sb) return true;

  // Strategy 3: substring containment
  if (sa.includes(sb) || sb.includes(sa)) return true;

  // Strategy 4: character overlap — count shared Chinese characters
  const charsA = new Set([...sa].filter(isChineseChar));
  const charsB = new Set([...sb].filter(isChineseChar));

  if (charsA.size === 0 || charsB.size === 0) return false;

  let shared = 0;
  for (const c of charsA) {
    if (charsB.has(c)) shared++;
  }

  const shorterLen = Math.min(charsA.size, charsB.size);
  // If >= 50% of the shorter term's chars overlap, consider it a match
  return shared / shorterLen >= 0.5;
}

function isChineseChar(c: string): boolean {
  return /[一-鿿]/.test(c);
}

/**
 * Soft Jaccard similarity — uses termMatch for intelligent Chinese comparison.
 * Returns a value 0-1.
 */
function softJaccard(a: string[], b: string[]): number {
  if (a.length === 0 && b.length === 0) return 1;
  if (a.length === 0 || b.length === 0) return 0;

  // Build a match matrix: for each pair, determine if they match
  const matchedA = new Set<number>();
  const matchedB = new Set<number>();

  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < b.length; j++) {
      if (termsMatch(a[i], b[j])) {
        matchedA.add(i);
        matchedB.add(j);
      }
    }
  }

  // Soft intersection: number of matched terms
  const softIntersection = Math.max(matchedA.size, matchedB.size);
  const union = a.length + b.length - softIntersection;

  return union === 0 ? 0 : softIntersection / union;
}

// =============== West Lake Strong Matching (Requirement 4) ===============

/**
 * West Lake photo trigger tags. If ≥2 of these appear anywhere in
 * the analysis result, we consider it a West Lake scene.
 */
const WEST_LAKE_TRIGGERS = new Set([
  '湖面', '水面', '湖水', '水边', '船', '游船', '树枝', '远山', '小岛', '垂柳', '长椅',
  '西湖', '白堤', '苏堤', '湖滨', '孤山', '杨公堤', '柳浪闻莺', '水岸线',
]);

/**
 * Spot tags that indicate the spot is near/at West Lake.
 */
const WEST_LAKE_SPOT_TAGS = new Set([
  '西湖', '湖边', '水岸', '自然园林', '湖滨', '游船', '水面', '水景', '湖面',
  '垂柳', '白堤', '苏堤', '孤山', '杨公堤', '柳浪闻莺',
]);

/**
 * If the analysis looks like a West Lake waterfront photo,
 * boost spots that are on the West Lake shoreline.
 *
 * Returns a bonus value (0–20) added to finalScore.
 */
function calcWestLakeBoost(analysis: SceneAnalysis, spot: HangzhouSpot): number {
  // Collect all analysis tags
  const allAnalysisTags = [
    ...analysis.sceneTypes,
    ...analysis.backgroundElements,
    ...analysis.poiKeywords,
    ...analysis.spatialStructure,
  ];

  // Count how many West Lake trigger tags appear (via expanded matching)
  let triggerCount = 0;
  for (const trigger of WEST_LAKE_TRIGGERS) {
    for (const tag of allAnalysisTags) {
      if (termsMatch(tag, trigger)) {
        triggerCount++;
        break;
      }
    }
  }

  // Require 2+ triggers to activate
  if (triggerCount < 2) return 0;

  // Check if this spot is West Lake related
  const allSpotTags = [
    ...spot.sceneTypes,
    ...spot.backgroundElements,
    ...spot.spatialFeatures,
    spot.name,
    spot.address,
    spot.description,
  ];

  let spotScore = 0;
  for (const indicator of WEST_LAKE_SPOT_TAGS) {
    for (const tag of allSpotTags) {
      if (termsMatch(tag, indicator)) {
        spotScore++;
        break;
      }
    }
  }

  if (spotScore === 0) return 0;

  // Bonus: proportional to trigger × spot relevance, capped at 20
  const bonus = Math.min(20, triggerCount * spotScore * 1.5);
  if (DEBUG && bonus > 0) {
    debug(`  🏆 WestLake bonus for "${spot.name}": +${bonus.toFixed(0)} (triggers=${triggerCount}, spotRelevance=${spotScore})`, {});
  }
  return Math.round(bonus);
}

// =============== Individual Scoring Functions ===============

/**
 * Scene type matching (Requirement 3).
 * Returns a value 0-1 using expanded tag matching.
 */
function calcSceneMatch(analysis: SceneAnalysis, spot: HangzhouSpot): number {
  const score = softJaccard(analysis.sceneTypes, spot.sceneTypes);
  debug(`  sceneMatch: analysis=[${analysis.sceneTypes}] spot=[${spot.sceneTypes}] → ${score.toFixed(3)}`, {});
  return score;
}

/**
 * Background element matching (Requirement 3).
 * Returns a value 0-1 using expanded tag matching.
 */
function calcElementMatch(analysis: SceneAnalysis, spot: HangzhouSpot): number {
  const score = softJaccard(analysis.backgroundElements, spot.backgroundElements);
  debug(`  elementMatch: analysis=[${analysis.backgroundElements}] spot=[${spot.backgroundElements}] → ${score.toFixed(3)}`, {});
  return score;
}

/**
 * Match AI's spatialStructure against spot's spatialFeatures.
 */
function calcSpatialMatch(analysis: SceneAnalysis, spot: HangzhouSpot): number {
  const score = softJaccard(analysis.spatialStructure, spot.spatialFeatures);
  debug(`  spatialMatch: analysis=[${analysis.spatialStructure}] spot=[${spot.spatialFeatures}] → ${score.toFixed(3)}`, {});
  return score;
}

/**
 * Match AI's poiKeywords against spot data.
 * Checks if any keyword appears in the spot's name, address, sceneTypes, or description.
 */
function calcKeywordMatch(analysis: SceneAnalysis, spot: HangzhouSpot): number {
  if (analysis.poiKeywords.length === 0) return 0;

  const searchText = [
    spot.name,
    spot.address,
    ...spot.sceneTypes,
    ...spot.backgroundElements,
    ...expandTags(spot.sceneTypes),     // also check expanded forms!
    ...expandTags(spot.backgroundElements),
    spot.description,
  ].join(' ').toLowerCase();

  let matchedCount = 0;
  for (const kw of analysis.poiKeywords) {
    const kwLower = kw.toLowerCase().trim();
    if (!kwLower) continue;

    // Direct substring match
    if (searchText.includes(kwLower)) {
      matchedCount++;
      continue;
    }

    // Character-level match against spot name
    const nameLower = spot.name.toLowerCase();
    if (isChineseChar(kwLower[0]) && termsMatch(kwLower, nameLower)) {
      matchedCount += 0.7;
      continue;
    }

    // Partial match against address
    const addrLower = spot.address.toLowerCase();
    if (isChineseChar(kwLower[0]) && [...kwLower].filter(isChineseChar).some(c => addrLower.includes(c))) {
      matchedCount += 0.3;
    }
  }

  const score = Math.min(1, matchedCount / Math.max(analysis.poiKeywords.length, 1));
  debug(`  keywordMatch: keywords=[${analysis.poiKeywords}] vs spot="${spot.name}" → ${score.toFixed(3)}`, {});
  return score;
}

function calcDistanceScore(
  spotLng: number,
  spotLat: number,
  userLng: number,
  userLat: number
): number {
  const d = haversineDistance(spotLng, spotLat, userLng, userLat);
  const maxDistance = 20000; // 20km
  const score = Math.max(0, 1 - d / maxDistance);
  return score;
}

export function haversineDistance(
  lng1: number,
  lat1: number,
  lng2: number,
  lat2: number
): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function calcTimeBonus(bestTime: string): number {
  const now = new Date();
  const hour = now.getHours();

  if (bestTime.includes('清晨') && hour >= 5 && hour <= 9) return 1;
  if (bestTime.includes('午后') && hour >= 13 && hour <= 17) return 0.8;
  if (bestTime.includes('傍晚') && hour >= 16 && hour <= 20) return 0.9;
  if (bestTime.includes('黄昏') && hour >= 16 && hour <= 19) return 1;
  if (bestTime.includes('全天')) return 0.8;

  if (hour >= 7 && hour <= 18) return 0.6;
  return 0.3;
}

// =============== Main Scoring Function ===============

/**
 * Calculate recommendation score for a single spot.
 *
 * Weight breakdown (9 dimensions):
 *   sceneMatch      0.20  — what kind of scene (lake, street, garden...)
 *   elementMatch    0.20  — what's in the frame (water, trees, walls...)
 *   keywordMatch    0.15  — AI poiKeywords vs spot name/address/description
 *   distanceScore   0.15  — how close to default Hangzhou center
 *   spatialMatch    0.10  — physical layout match
 *   transportBonus  0.08  — transit accessibility
 *   popularityBonus 0.05  — how popular
 *   opennessBonus   0.03  — public access
 *   timeBonus       0.04  — right time of day
 *
 * + West Lake boost (0–20 additive, Requirement 4)
 */
export function calculateSpotScore(
  analysis: SceneAnalysis,
  spot: HangzhouSpot,
  userLng: number = 120.150,
  userLat: number = 30.246
): SpotScore {
  // Calculate raw 0-1 components — guard against all invalid values (Requirement 6)
  const sceneMatch = safeNumber(calcSceneMatch(analysis, spot), 0);
  const elementMatch = safeNumber(calcElementMatch(analysis, spot), 0);
  const keywordMatch = safeNumber(calcKeywordMatch(analysis, spot), 0);
  const spatialMatch = safeNumber(calcSpatialMatch(analysis, spot), 0);
  const distanceScore = safeNumber(calcDistanceScore(spot.lng, spot.lat, userLng, userLat), 0);
  const transportBonus = safeNumber(spot.transportScore / 100, 0);
  const popularityBonus = safeNumber(spot.popularity / 100, 0);
  const opennessBonus = safeNumber(spot.openness / 100, 0);
  const timeBonus = safeNumber(calcTimeBonus(spot.bestTime), 0.5);

  // West Lake boost (Requirement 4)
  const westLakeBoost = safeNumber(calcWestLakeBoost(analysis, spot), 0);

  // Weighted sum (0-1 scale) × 100 + West Lake boost
  const weightedSum =
    sceneMatch     * 0.20 +
    elementMatch   * 0.20 +
    keywordMatch   * 0.15 +
    distanceScore  * 0.15 +
    spatialMatch   * 0.10 +
    transportBonus * 0.08 +
    popularityBonus* 0.05 +
    opennessBonus  * 0.03 +
    timeBonus      * 0.04;

  // finalScore: 0-100 + West Lake bonus, clamped to [0, 100] (Requirement 6)
  let finalScore = Math.round(weightedSum * 100 + westLakeBoost);
  finalScore = clampScore(finalScore);

  debug(`🏷️  ${spot.name} (${spot.id})`, {
    sceneMatch: sceneMatch.toFixed(3),
    elementMatch: elementMatch.toFixed(3),
    keywordMatch: keywordMatch.toFixed(3),
    spatialMatch: spatialMatch.toFixed(3),
    distanceScore: distanceScore.toFixed(3),
    transportBonus: transportBonus.toFixed(3),
    popularityBonus: popularityBonus.toFixed(3),
    opennessBonus: opennessBonus.toFixed(3),
    timeBonus: timeBonus.toFixed(3),
    westLakeBoost,
    finalScore,
  });

  return {
    sceneMatch,
    elementMatch,
    distanceScore,
    transportBonus,
    popularityBonus,
    opennessBonus,
    timeBonus,
    finalScore,
  };
}

// =============== Safety Helpers (Requirement 6) ===============

/**
 * Guard against undefined, null, NaN, or Infinity.
 * Returns `fallback` if the value is invalid.
 */
function safeNumber(value: unknown, fallback: number): number {
  if (value === undefined || value === null) return fallback;
  if (typeof value !== 'number') return fallback;
  if (!Number.isFinite(value)) return fallback;
  return value;
}

/**
 * Clamp finalScore to valid range [0, 100].
 */
function clampScore(score: number): number {
  if (!Number.isFinite(score)) return 50; // absolute safety net
  return Math.max(0, Math.min(100, Math.round(score)));
}

// =============== Reasons ===============

export function generateReasons(
  analysis: SceneAnalysis,
  spot: HangzhouSpot,
  score: SpotScore
): string[] {
  const reasons: string[] = [];

  if (score.sceneMatch > 0.3) {
    const spotSceneTerms = [...spot.sceneTypes, ...spot.suitableFor];
    const matched = analysis.sceneTypes.filter((s) =>
      spotSceneTerms.some((term) => termsMatch(s, term))
    );
    if (matched.length > 0) {
      reasons.push(`场景类型匹配：${matched.join('、')}`);
    }
  }

  if (score.elementMatch > 0.3) {
    const matched = analysis.backgroundElements.filter((e) =>
      spot.backgroundElements.some((se) => termsMatch(e, se))
    );
    if (matched.length > 0) {
      reasons.push(`背景元素重合：${matched.slice(0, 3).join('、')}`);
    }
  }

  if (spot.userRating >= 4.5) {
    reasons.push(`摄影师评分 ${spot.userRating} 分，实地验证好评`);
  }

  if (spot.transportScore >= 85) {
    reasons.push('交通便利，地铁/公交直达');
  }

  return reasons;
}

// =============== Marker Size ===============

export function getMarkerSize(finalScore: number): 'lg' | 'md' | 'sm' | 'hidden' {
  if (finalScore >= 90) return 'lg';
  if (finalScore >= 75) return 'md';
  if (finalScore >= 60) return 'sm';
  return 'hidden';
}

// =============== Exported Test Helper (Requirement 7) ===============

/**
 * Run a quick test with the specified mock analysisResult.
 * Must be called after hangzhouSpots is available.
 * Call from browser console: __testScore()
 */
export function runScoreTest(getSpots: () => HangzhouSpot[]) {
  const testAnalysis: SceneAnalysis = {
    sceneTypes: ['湖边', '自然风景', '水边人像'],
    backgroundElements: ['湖面', '树枝', '船', '远山', '小岛'],
    spatialStructure: ['开阔水面', '前景遮挡', '远景层次'],
    poiKeywords: ['西湖', '湖边', '公园', '水岸'],
    shootingMood: ['自然', '安静', '日系'],
    recommendationHint: '测试',
  };

  console.log('========== Score Test ==========');
  console.log('Analysis:', JSON.stringify(testAnalysis, null, 2));

  const spots = getSpots();
  console.log(`Testing against ${spots.length} spots...`);

  const scored = spots.map((spot) => {
    const s = calculateSpotScore(testAnalysis, spot, 120.150, 30.246);
    return { name: spot.name, id: spot.id, ...s };
  });
  scored.sort((a, b) => b.finalScore - a.finalScore);

  console.log('========== Results ==========');
  for (const s of scored) {
    const bar = '█'.repeat(Math.max(0, Math.round(s.finalScore / 2)));
    console.log(`  ${String(s.finalScore).padStart(3)} ${bar} ${s.name} (${s.id})`);
  }

  const top5 = scored.slice(0, 5).map((s) => s.name);
  console.log(`\n✅ Top 5 recommended: ${top5.join('、')}`);
  console.log(`Total spots with score > 0: ${scored.filter((s) => s.finalScore > 0).length}`);
  console.log(`Total spots with score >= 40: ${scored.filter((s) => s.finalScore >= 40).length}`);

  return scored;
}
