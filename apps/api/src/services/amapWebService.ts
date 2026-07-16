/**
 * 高德地图 Web API 服务封装
 * 文档: https://lbs.amap.com/api/webservice/summary
 */

const AMAP_BASE = 'https://restapi.amap.com/v3';

function getKey(): string | null {
  const key = process.env.AMAP_WEB_KEY;
  if (!key || key === 'your_amap_key_here') return null;
  return key;
}

interface POIItem {
  id: string;
  name: string;
  address: string;
  location: string; // "lng,lat"
  typecode: string;
  photos?: { url: string }[];
}

/**
 * Search POI by keywords around a center point
 */
export async function searchPOI(
  keywords: string,
  city: string = '杭州',
  lng?: number,
  lat?: number
): Promise<POIItem[]> {
  const key = getKey();
  if (!key) {
    console.log('[amapWebService] No API key, returning empty results');
    return [];
  }

  try {
    const params = new URLSearchParams({
      key,
      keywords,
      city,
      offset: '20',
      extensions: 'all',
    });
    if (lng !== undefined && lat !== undefined) {
      params.set('location', `${lng},${lat}`);
      params.set('radius', '20000');
    }

    const resp = await fetch(`${AMAP_BASE}/place/text?${params}`);
    const data = (await resp.json()) as { status: string; pois?: POIItem[] };

    if (data.status === '1' && data.pois) {
      return data.pois;
    }
    return [];
  } catch (error) {
    console.error('[amapWebService] POI search failed:', error);
    return [];
  }
}

/**
 * Get route planning between two points
 */
export async function getRoute(
  origin: string,   // "lng,lat"
  destination: string,
  mode: 'walking' | 'transit' | 'driving' = 'driving'
): Promise<unknown> {
  const key = getKey();
  if (!key) return null;

  try {
    const typeMap = {
      walking: 'walking',
      transit: 'transit/integrated',
      driving: 'driving',
    };

    const params = new URLSearchParams({
      key,
      origin,
      destination,
      showFields: 'cost,duration,navi',
    });

    const resp = await fetch(`${AMAP_BASE}/direction/${typeMap[mode]}?${params}`);
    const data: unknown = await resp.json();
    return data;
  } catch (error) {
    console.error('[amapWebService] Route planning failed:', error);
    return null;
  }
}
