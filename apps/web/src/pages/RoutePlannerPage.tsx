import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import AppShell from '../components/layout/AppShell';
import EditorialTopBar from '../components/layout/EditorialTopBar';
import ShootingDepartureCard from '../components/location/ShootingDepartureCard';
import RoutePanel from '../components/map/RoutePanel';
import SpotCard from '../components/spots/SpotCard';
import { hangzhouSpots } from '../data/hangzhouSpots';
import { getRecommendations } from '../services/recommendService';
import { generateAmapNavUri, getMultiStopRoute } from '../services/routeService';
import type { MultiStopRoute, RecommendedSpot, SceneAnalysis } from '../types';
import { calculateSpotScore, generateReasons } from '../utils/score';

function storedAnalysis(): SceneAnalysis | null {
  const raw = sessionStorage.getItem('framescour_analysis') ?? localStorage.getItem('framescour_analysis');
  if (!raw) return null;
  try { return JSON.parse(raw) as SceneAnalysis; } catch { return null; }
}

export default function RoutePlannerPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const requestedId = params.get('spotId');
  const [candidates, setCandidates] = useState<RecommendedSpot[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [route, setRoute] = useState<MultiStopRoute | null>(null);
  const [loading, setLoading] = useState(true);
  const [analysis, setAnalysis] = useState<SceneAnalysis | null>(null);
  const [departureItem, setDepartureItem] = useState<RecommendedSpot | null>(null);
  const [departureOpen, setDepartureOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const analysis = storedAnalysis();
      if (!analysis) {
        navigate('/upload', { replace: true });
        return;
      }
      setAnalysis(analysis);
      const recommendations = await getRecommendations(analysis);
      let requested = recommendations.find((item) => item.spot.id === requestedId);
      if (!requested && requestedId) {
        const spot = hangzhouSpots.find((item) => item.id === requestedId);
        if (spot) {
          const score = calculateSpotScore(analysis, spot);
          requested = { spot, score, reasons: generateReasons(analysis, spot, score) };
        }
      }
      const nextCandidates = [requested, ...recommendations.filter((item) => item.spot.id !== requested?.spot.id)]
        .filter((item): item is RecommendedSpot => Boolean(item))
        .slice(0, 5);
      const initial = new Set(nextCandidates.slice(0, 3).map((item) => item.spot.id));
      if (requested) initial.add(requested.spot.id);
      const selected = nextCandidates.filter((item) => initial.has(item.spot.id)).slice(0, 5);
      if (cancelled) return;
      setCandidates(nextCandidates);
      setSelectedIds(new Set(selected.map((item) => item.spot.id)));
      setRoute(await getMultiStopRoute(selected));
      setLoading(false);
    }
    load();
    return () => { cancelled = true; };
  }, [navigate, requestedId]);

  const requestedName = useMemo(
    () => candidates.find((item) => item.spot.id === requestedId)?.spot.name,
    [candidates, requestedId],
  );

  function toggle(id: string) {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) {
        if (next.size <= 2) return current;
        next.delete(id);
      } else {
        if (next.size >= 5) return current;
        next.add(id);
      }
      setRoute(null);
      return next;
    });
  }

  async function regenerate() {
    const selected = candidates.filter((item) => selectedIds.has(item.spot.id));
    if (selected.length < 2) return;
    setLoading(true);
    setRoute(await getMultiStopRoute(selected));
    setLoading(false);
  }

  function openDeparture(spotId: string) {
    const item = candidates.find((candidate) => candidate.spot.id === spotId);
    if (!item) return;
    setDepartureItem(item);
    setDepartureOpen(true);
  }

  const closeDeparture = useCallback(() => setDepartureOpen(false), []);

  return (
    <AppShell className="min-h-full">
      <EditorialTopBar eyebrow="SCOUTING ROUTE" subline="05 · LOCAL PLAN" onBack={() => navigate(requestedId ? `/detail/${requestedId}` : '/map')} backSize="small" />
      <article className="fs-page-pad py-8 pb-10">
        <p className="fs-meta text-[#2F4A3C]">Route draft</p>
        <h1 className="mt-3 text-[32px] font-semibold leading-[36px] tracking-[-0.035em]">把推荐地点，排成一次可执行的踩点行程。</h1>
        <p className="fs-body mt-4">
          {requestedName ? `“${requestedName}”已加入当前路线。` : '已根据推荐分数与地点距离生成默认顺序。'} 你可以选择 2–5 个地点重新规划。
        </p>

        <section className="mt-8">
          <div className="fs-section-head">
            <p className="fs-meta text-[#6E6E77]">Select spots</p>
            <p className="fs-meta text-[#2F4A3C]">{selectedIds.size} / 5</p>
          </div>
          <div>
            {candidates.map((item) => (
              <SpotCard key={item.spot.id} item={item} variant="candidate" selected={selectedIds.has(item.spot.id)} onClick={() => toggle(item.spot.id)} />
            ))}
          </div>
          <button type="button" onClick={regenerate} disabled={selectedIds.size < 2 || loading} className="mt-4 flex h-10 w-full items-center justify-center rounded-xl border border-[#D1D1D6] text-[13px] font-medium disabled:opacity-40">
            {loading ? '正在计算…' : '按当前选择重新规划'}
          </button>
        </section>

        <section className="mt-10">
          <div className="fs-section-head"><p className="fs-meta text-[#6E6E77]">Route overview</p><p className="fs-meta text-[#AEAEB5]">Mock data</p></div>
          <div className="mt-5">
            {route ? <RoutePanel type="multi" route={route} onOpenDeparture={openDeparture} /> : <p className="py-12 text-center text-[13px] text-[#AEAEB5]">调整完成后重新生成路线</p>}
          </div>
        </section>

        <div className="mt-8 rounded-xl bg-[#F5F5F7] p-4">
          <p className="fs-meta text-[#6E6E77]">Phase 1 note</p>
          <p className="mt-2 text-[12px] leading-[18px] text-[#6E6E77]">当前路线由本地最近邻逻辑生成；“开始踩点路线”会先展示拍摄出发卡，确认后再打开高德导航。</p>
        </div>
      </article>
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
