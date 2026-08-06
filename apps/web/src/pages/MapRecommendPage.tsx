import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppShell from '../components/layout/AppShell';
import GlobeView from '../components/globe/GlobeView';
import RealAMapView from '../components/map/RealAMapView';
import ShootingDepartureCard from '../components/location/ShootingDepartureCard';
import SpotCard from '../components/spots/SpotCard';
import { getRecommendations } from '../services/recommendService';
import { generateAmapNavUri } from '../services/routeService';
import type { RecommendedSpot, SceneAnalysis } from '../types';

type ViewMode = 'globe' | 'map';

function readAnalysis(): SceneAnalysis | null {
  const raw = sessionStorage.getItem('framescour_analysis') ?? localStorage.getItem('framescour_analysis');
  if (!raw) return null;
  sessionStorage.setItem('framescour_analysis', raw);
  try { return JSON.parse(raw) as SceneAnalysis; } catch { return null; }
}

function readRecommendations(): RecommendedSpot[] | null {
  const raw = sessionStorage.getItem('framescour_recommendations') ?? localStorage.getItem('framescour_recommendations');
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed as RecommendedSpot[] : null;
  } catch {
    return null;
  }
}

export default function MapRecommendPage() {
  const navigate = useNavigate();
  const [spots, setSpots] = useState<RecommendedSpot[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('globe');
  const [analysis, setAnalysis] = useState<SceneAnalysis | null>(null);
  const [departureItem, setDepartureItem] = useState<RecommendedSpot | null>(null);
  const [departureOpen, setDepartureOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const analysis = readAnalysis();
    if (!analysis) {
      navigate('/upload', { replace: true });
      return;
    }
    setAnalysis(analysis);
    const storedRecommendations = readRecommendations();
    if (storedRecommendations?.length) {
      setSpots(storedRecommendations);
      setSelectedId(storedRecommendations[0].spot.id);
      setLoading(false);
      return;
    }
    getRecommendations(analysis).then((results) => {
      if (cancelled) return;
      setSpots(results);
      setSelectedId(results[0]?.spot.id ?? '');
      setLoading(false);
    });
    return () => { cancelled = true; };
  }, [navigate]);

  const selectedSpot = spots.find((item) => item.spot.id === selectedId) ?? spots[0];
  const selectedRank = Math.max(1, spots.findIndex((item) => item.spot.id === selectedSpot?.spot.id) + 1);

  function handleViewDetail() {
    const spotId = selectedSpot?.spot?.id?.trim();
    if (!spotId) {
      if (import.meta.env.DEV) {
        console.error('[FrameScout] 无法打开地点详情：当前 selectedSpot 缺少 spot.id。', selectedSpot);
      }
      return;
    }
    navigate(`/detail/${encodeURIComponent(spotId)}`);
  }

  function handlePlanRoute(item: RecommendedSpot) {
    setDepartureItem(item);
    setDepartureOpen(true);
  }

  const closeDeparture = useCallback(() => setDepartureOpen(false), []);

  return (
    <AppShell tone="dark" className="h-[calc(100dvh-58px)] min-h-[610px]">
      <header className="relative z-40 flex h-[92px] items-center justify-between border-b border-white/10 bg-[#0A0A0F] px-4">
        <div>
          <p className="fs-meta text-white/45">FRAME SCOUT · {viewMode.toUpperCase()}</p>
          <h1 className="mt-2 text-[19px] font-medium leading-6 tracking-[-0.02em]">杭州摄影地点推荐</h1>
        </div>
        <div className="view-switch" role="group" aria-label="地图视图">
          <span
            aria-hidden="true"
            className="view-switch-indicator"
            data-position={viewMode}
          />
          <button
            type="button"
            onClick={() => setViewMode('globe')}
            aria-pressed={viewMode === 'globe'}
            className={`relative z-10 flex h-full items-center justify-center rounded-full transition-colors duration-200 ${
              viewMode === 'globe' ? 'text-[#0A0A0F]' : 'text-white/35'
            }`}
          >
            GLOBE
          </button>
          <button
            type="button"
            onClick={() => setViewMode('map')}
            aria-pressed={viewMode === 'map'}
            className={`relative z-10 flex h-full items-center justify-center rounded-full transition-colors duration-200 ${
              viewMode === 'map' ? 'text-[#0A0A0F]' : 'text-white/35'
            }`}
          >
            MAP
          </button>
        </div>
      </header>

      <div className="h-[calc(100%-92px)]">
        {loading ? (
          <div className="flex h-full items-center justify-center">
            <div className="text-center"><span className="mx-auto block h-8 w-8 animate-spin rounded-full border border-white/15 border-t-white" /><p className="fs-meta mt-4 text-white/45">LOADING SPOTS</p></div>
          </div>
        ) : selectedSpot ? viewMode === 'globe' ? (
          <GlobeView spots={spots} selectedId={selectedId} onSelect={setSelectedId}>
            <SpotCard item={selectedSpot} rank={selectedRank} variant="foreground" onClick={handleViewDetail} onPlanRoute={() => handlePlanRoute(selectedSpot)} />
          </GlobeView>
        ) : (
          <div className="relative h-full touch-none overflow-hidden overscroll-contain">
            <RealAMapView
              key="amap-real-normal-v1"
              spots={spots}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
            <div className="pointer-events-none absolute inset-x-4 bottom-2 z-30">
              <div className="pointer-events-auto touch-none fs-reveal">
                <SpotCard
                  item={selectedSpot}
                  rank={selectedRank}
                  variant="foreground"
                  onClick={handleViewDetail}
                  onPlanRoute={() => handlePlanRoute(selectedSpot)}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="flex h-full flex-col items-center justify-center px-6 text-center">
            <p className="text-[22px] font-medium">没有找到匹配地点</p>
            <button type="button" onClick={() => navigate('/upload')} className="mt-5 h-10 rounded-full border border-white/20 px-5 text-[13px]">重新上传</button>
          </div>
        )}
      </div>
      <ShootingDepartureCard
        open={departureOpen}
        location={departureItem?.spot ?? null}
        matchScore={departureItem?.score.finalScore}
        analysis={analysis}
        onClose={closeDeparture}
        navigationUrl={departureItem ? generateAmapNavUri(departureItem.spot.lng, departureItem.spot.lat, departureItem.spot.name) : ''}
      />
    </AppShell>
  );
}
