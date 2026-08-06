import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AppShell from '../components/layout/AppShell';
import EditorialTopBar from '../components/layout/EditorialTopBar';
import ShootingDepartureCard from '../components/location/ShootingDepartureCard';
import SpotGallery from '../components/spots/SpotGallery';
import SpotScore from '../components/spots/SpotScore';
import { hangzhouSpots } from '../data/hangzhouSpots';
import { generateAmapNavUri } from '../services/routeService';
import type { SceneAnalysis, SpotScore as SpotScoreType } from '../types';
import { calculateSpotScore, generateReasons, haversineDistance } from '../utils/score';
import { formatDistance } from '../utils/distance';

function readAnalysis(): SceneAnalysis | null {
  const raw = sessionStorage.getItem('framescour_analysis') ?? localStorage.getItem('framescour_analysis');
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SceneAnalysis;
  } catch {
    return null;
  }
}

function Section({ number, title, children }: { number: string; title: string; children: React.ReactNode }) {
  return (
    <section>
      <div className="fs-section-head">
        <span className="fs-meta text-[#AEAEB5]">{number}</span>
        <h2 className="text-[15px] font-medium">{title}</h2>
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default function SpotDetailPage() {
  const params = useParams<{ spotId?: string; id?: string }>();
  const navigate = useNavigate();
  const spotId = params.spotId ?? params.id;
  const spot = hangzhouSpots.find((item) => item.id === spotId);
  const [score, setScore] = useState<SpotScoreType | null>(null);
  const [reasons, setReasons] = useState<string[]>([]);
  const [analysis, setAnalysis] = useState<SceneAnalysis | null>(null);
  const [departureOpen, setDepartureOpen] = useState(false);

  useEffect(() => {
    if (!spot) return;
    const analysis = readAnalysis();
    if (!analysis) return;
    setAnalysis(analysis);
    const nextScore = calculateSpotScore(analysis, spot);
    setScore(nextScore);
    setReasons(generateReasons(analysis, spot, nextScore));
  }, [spot]);

  const closeDeparture = useCallback(() => setDepartureOpen(false), []);

  const referenceImages = useMemo(() => {
    if (!spot) return [];
    const related = hangzhouSpots
      .filter((item) => item.id !== spot.id)
      .flatMap((item) => [...item.photos, ...item.sampleWorks]);
    return [...spot.sampleWorks, ...related].slice(0, Math.max(0, 4 - spot.photos.length));
  }, [spot]);

  if (!spot) {
    return (
      <AppShell className="min-h-[calc(100dvh-60px)]">
        <EditorialTopBar eyebrow="SPOT DETAIL" subline="NOT FOUND" onBack={() => navigate('/map')} backSize="small" />
        <div className="fs-page-pad py-20 text-center">
          <p className="text-[24px] font-medium">地点不存在</p>
          <button type="button" onClick={() => navigate('/map')} className="fs-primary mt-6">返回地图</button>
        </div>
      </AppShell>
    );
  }

  const distance = Math.round(haversineDistance(spot.lng, spot.lat, 120.1638, 30.2492));
  const displayReasons = reasons.length > 0 ? reasons : ['地点特征与当前样片的场景结构相近', '光线与空间条件适合继续踩点确认'];

  return (
    <AppShell className="min-h-full">
      <EditorialTopBar
        eyebrow="SPOT DETAIL"
        subline="04 · HANGZHOU"
        onBack={() => navigate('/map')}
        backSize="small"
        trailing={<span className="fs-meta text-[#6E6E77]">{spot.lat.toFixed(3)}°N</span>}
      />

      <div className="relative aspect-[390/256] w-full overflow-hidden bg-[#F5F5F7]">
        <img src={spot.photos[0]} alt={spot.name} className="h-full w-full object-cover" />
        <span className="absolute bottom-3 left-4 rounded-full bg-black/55 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-white backdrop-blur-sm">
          Location study
        </span>
      </div>

      <article className="fs-page-pad py-8 pb-10">
        <div className="flex items-start justify-between gap-4 border-b border-[#E5E5EA] pb-7">
          <div className="min-w-0">
            <p className="fs-meta text-[#6E6E77]">Recommended spot</p>
            <h1 className="mt-3 text-[40px] font-semibold leading-[42px] tracking-[-0.045em]">{spot.name}</h1>
            <p className="mt-3 text-[13px] leading-5 text-[#6E6E77]">{spot.address}</p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-[32px] font-semibold leading-8 text-[#FF9F0A]">{score?.finalScore ?? '—'}</p>
            <p className="fs-meta mt-2 text-[#AEAEB5]">Match</p>
          </div>
        </div>

        <div className="grid grid-cols-3 divide-x divide-[#E5E5EA] border-b border-[#E5E5EA] py-5 text-center">
          <div><p className="text-[16px] font-medium">{formatDistance(distance)}</p><p className="fs-meta mt-1 text-[#AEAEB5]">Distance</p></div>
          <div><p className="text-[16px] font-medium">{spot.userRating.toFixed(1)}</p><p className="fs-meta mt-1 text-[#AEAEB5]">Rating</p></div>
          <div><p className="text-[16px] font-medium">{spot.transportScore}</p><p className="fs-meta mt-1 text-[#AEAEB5]">Transit</p></div>
        </div>

        <div className="mt-8 space-y-8">
          <Section number="01" title="地点观察">
            <p className="fs-body">{spot.description}</p>
            <p className="mt-4 border-l-2 border-[#2997FF] pl-4 text-[14px] font-medium leading-5">最佳拍摄时间：{spot.bestTime}</p>
          </Section>

          <Section number="02" title="为什么推荐">
            <ol className="divide-y divide-[#E5E5EA] border-y border-[#E5E5EA]">
              {displayReasons.map((reason, index) => (
                <li key={`${reason}-${index}`} className="grid min-h-[58px] grid-cols-[30px_1fr] items-center gap-3">
                  <span className="fs-meta text-[#2997FF]">{String(index + 1).padStart(2, '0')}</span>
                  <span className="text-[13px] leading-5 text-[#6E6E77]">{reason}</span>
                </li>
              ))}
            </ol>
          </Section>

          {score && <Section number="03" title="匹配维度"><SpotScore score={score} /></Section>}

          <Section number="04" title="拍摄参考">
            <SpotGallery photos={spot.photos} sampleWorks={referenceImages} />
          </Section>

          <Section number="05" title="适合与注意">
            <div className="flex flex-wrap gap-2">{spot.suitableFor.map((item) => <span key={item} className="fs-tag">{item}</span>)}</div>
            <div className="mt-5 rounded-xl bg-[#F5F5F7] p-4">
              <p className="fs-meta text-[#6E6E77]">Field note</p>
              <p className="mt-2 text-[13px] leading-5 text-[#6E6E77]">到达后请先确认现场开放状态、光线方向与人流，尊重公共空间和现场管理要求。</p>
            </div>
          </Section>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-2 border-t border-[#E5E5EA] pt-6">
          <button type="button" onClick={() => navigate(`/route?spotId=${spot.id}`)} className="flex h-12 items-center justify-between rounded-xl bg-[#2F4A3C] px-5 text-[15px] font-medium text-white">
            加入踩点路线 <span aria-hidden="true">＋</span>
          </button>
          <button type="button" onClick={() => setDepartureOpen(true)} className="flex h-12 items-center justify-between rounded-xl border border-[#D1D1D6] px-4 text-[14px] font-medium text-[#1A1A1E]">
            规划路线 <span aria-hidden="true">→</span>
          </button>
        </div>
      </article>
      <ShootingDepartureCard
        open={departureOpen}
        location={spot}
        matchScore={score?.finalScore}
        analysis={analysis}
        onClose={closeDeparture}
        navigationUrl={generateAmapNavUri(spot.lng, spot.lat, spot.name)}
      />
    </AppShell>
  );
}
