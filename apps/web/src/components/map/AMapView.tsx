import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import type { RecommendedSpot } from '../../types';
import { isAMapAvailable } from '../../services/amapService';
import SpotMarker from './SpotMarker';
import SpotHoverCard from './SpotHoverCard';

interface Props {
  spots: RecommendedSpot[];
  hoveredId?: string | null;
  onMarkerHover?: (id: string | null) => void;
  userLng?: number;
  userLat?: number;
}

/** Hangzhou bounding box for mock map projection */
const BOUNDS = {
  minLng: 120.04,
  maxLng: 120.23,
  minLat: 30.17,
  maxLat: 30.37,
};

/** Project lng/lat to percentage position within the map container */
function project(lng: number, lat: number): { left: string; top: string } {
  const left = ((lng - BOUNDS.minLng) / (BOUNDS.maxLng - BOUNDS.minLng)) * 100;
  const top = ((BOUNDS.maxLat - lat) / (BOUNDS.maxLat - BOUNDS.minLat)) * 100;
  return { left: `${left}%`, top: `${top}%` };
}

/** West Lake center projection */
const LAKE_CENTER = project(120.145, 30.246);

/** Key road polylines (simplified) for mock map rendering */
const ROADS: { d: string }[] = [
  { d: 'M 46% 25% L 46% 78%' },          // Nanshan Road (vertical, east of lake)
  { d: 'M 32% 47% L 52% 47%' },           // Beishan Street (horizontal, north of lake)
  { d: 'M 35% 52% L 35% 78%' },           // Yanggong Causeway (west of lake)
  { d: 'M 48% 47% L 48% 68%' },           // Su Causeway (middle of lake)
  { d: 'M 18% 30% L 35% 50%' },           // Lingyin Road (diagonal)
  { d: 'M 75% 60% L 90% 68%' },           // Qiantang riverside (east)
  { d: 'M 8% 65% L 30% 72%' },            // West area road
  { d: 'M 55% 42% L 65% 45%' },           // Hubin area
  { d: 'M 65% 68% L 85% 55%' },           // Southeast diagonal
];

export default function AMapView({ spots, hoveredId, onMarkerHover, userLng = 120.1638, userLat = 30.2492 }: Props) {
  const [localHoveredId, setLocalHoveredId] = useState<string | null>(null);
  const navigate = useNavigate();
  const hasAMap = isAMapAvailable();

  const activeHoveredId = hoveredId !== undefined ? hoveredId : localHoveredId;

  const handleHover = useCallback(
    (id: string | null) => {
      setLocalHoveredId(id);
      onMarkerHover?.(id);
    },
    [onMarkerHover],
  );

  const hoveredItem = spots.find((s) => s.spot.id === activeHoveredId) ?? null;

  // ====== Mock Map (no AMap key) ======
  if (!hasAMap) {
    return (
      <div className="relative w-full overflow-hidden rounded-2xl bg-slate-900 shadow-2xl" style={{ height: 520 }}>
        {/* ---- Base terrain ---- */}
        <div className="absolute inset-0 bg-[#1a1f2e]" />

        {/* Map grid */}
        <div className="absolute inset-0 map-grid" />

        {/* Terrain contours */}
        <div className="absolute inset-0 map-contour" />

        {/* ---- Green hills (SW area - mountains) ---- */}
        <div
          className="absolute rounded-full bg-emerald-900/20 blur-xl"
          style={{ left: '2%', top: '55%', width: '35%', height: '40%' }}
        />
        <div
          className="absolute rounded-full bg-emerald-900/15 blur-xl"
          style={{ left: '15%', top: '20%', width: '25%', height: '35%' }}
        />

        {/* ---- West Lake ---- */}
        <div
          className="absolute water-shimmer"
          style={{
            left: LAKE_CENTER.left,
            top: LAKE_CENTER.top,
            width: '18%',
            height: '16%',
            transform: 'translate(-50%, -50%)',
            background: 'radial-gradient(ellipse, rgba(59,130,246,0.25) 0%, rgba(59,130,246,0.12) 50%, rgba(59,130,246,0.03) 100%)',
            borderRadius: '44% 56% 62% 38% / 42% 58% 45% 55%',
            boxShadow: 'inset 0 0 40px rgba(59,130,246,0.15), 0 0 30px rgba(59,130,246,0.08)',
          }}
        />

        {/* West Lake inner shimmer */}
        <div
          className="absolute water-shimmer"
          style={{
            left: LAKE_CENTER.left,
            top: LAKE_CENTER.top,
            width: '12%',
            height: '10%',
            transform: 'translate(-50%, -50%)',
            background: 'radial-gradient(ellipse, rgba(147,197,253,0.2) 0%, transparent 70%)',
            borderRadius: '50%',
          }}
        />

        {/* ---- Qiantang River (south-east edge) ---- */}
        <div
          className="absolute"
          style={{
            left: '65%',
            top: '78%',
            width: '35%',
            height: '5%',
            background: 'linear-gradient(90deg, rgba(59,130,246,0.08), rgba(59,130,246,0.15))',
            borderRadius: '0 60% 60% 0',
            filter: 'blur(2px)',
          }}
        />

        {/* ---- Roads ---- */}
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          {ROADS.map((road, i) => (
            <path
              key={i}
              d={road.d}
              stroke="rgba(255,255,255,0.07)"
              strokeWidth="0.5"
              fill="none"
              strokeLinecap="round"
            />
          ))}
        </svg>

        {/* ---- Spot Markers ---- */}
        {spots.map((item, i) => {
          const pos = project(item.spot.lng, item.spot.lat);
          return (
            <div
              key={item.spot.id}
              className="absolute marker-appear"
              style={{
                left: pos.left,
                top: pos.top,
                transform: 'translate(-50%, -50%)',
                animationDelay: `${i * 60}ms`,
                zIndex: activeHoveredId === item.spot.id ? 40 : 15,
              }}
            >
              <SpotMarker
                item={item}
                rank={i + 1}
                isHovered={activeHoveredId === item.spot.id}
                onClick={() => navigate(`/spot/${item.spot.id}`)}
                onHover={() => handleHover(item.spot.id)}
                onLeave={() => handleHover(null)}
              />
            </div>
          );
        })}

        {/* ---- User location ---- */}
        <div
          className="absolute"
          style={{
            left: project(userLng, userLat).left,
            top: project(userLng, userLat).top,
            transform: 'translate(-50%, -50%)',
            zIndex: 50,
          }}
        >
          <div className="relative">
            {/* Pulse rings */}
            <div className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-400/40 marker-pulse" />
            {/* Center dot */}
            <div className="relative h-3.5 w-3.5 rounded-full border-2 border-white bg-blue-500 shadow-lg" />
          </div>
        </div>

        {/* ---- Compass Rose ---- */}
        <div className="absolute right-4 top-4 flex flex-col items-center" style={{ zIndex: 20 }}>
          <div className="compass-rose opacity-70" />
          <span className="mt-0.5 text-[9px] font-medium text-white/30">北</span>
        </div>

        {/* ---- Scale Bar ---- */}
        <div className="absolute bottom-4 left-4 flex items-center gap-2" style={{ zIndex: 20 }}>
          <div className="flex items-center">
            <div className="h-1 w-12 rounded-l-sm bg-white/40" />
            <div className="h-1 w-12 bg-white/15" />
            <div className="h-1 w-12 rounded-r-sm bg-white/25" />
          </div>
          <span className="text-[9px] font-medium text-white/35">2km</span>
        </div>

        {/* ---- Mock mode indicator (subtle) ---- */}
        <div className="absolute bottom-4 right-4 rounded-full bg-white/5 px-2.5 py-1 text-[9px] text-white/15 backdrop-blur-sm" style={{ zIndex: 20 }}>
          模拟地图 · 配置 AMap Key 启用导航
        </div>

        {/* ---- Hover Card (floating over map) ---- */}
        {hoveredItem && (
          <div
            className="absolute z-50"
            style={{
              left: project(hoveredItem.spot.lng, hoveredItem.spot.lat).left,
              top: project(hoveredItem.spot.lng, hoveredItem.spot.lat).top,
              transform: 'translate(-50%, -120%)',
            }}
          >
            <SpotHoverCard item={hoveredItem} userLng={userLng} userLat={userLat} />
            {/* Little arrow pointing down to marker */}
            <div className="mx-auto h-0 w-0 border-l-8 border-r-8 border-t-8 border-l-transparent border-r-transparent border-t-white/95" />
          </div>
        )}
      </div>
    );
  }

  // ====== Real AMap placeholder ======
  return (
    <div className="relative w-full overflow-hidden rounded-2xl bg-slate-100 shadow-2xl" style={{ height: 520 }}>
      <div
        id="amap-container"
        className="h-full w-full"
      >
        <div className="flex h-full items-center justify-center text-sm text-slate-400">
          高德地图加载中...
        </div>
      </div>
      {/* Spot list below real map */}
      <div className="mt-4 space-y-2">
        {spots.map((item, i) => (
          <div
            key={item.spot.id}
            onMouseEnter={() => handleHover(item.spot.id)}
            onMouseLeave={() => handleHover(null)}
          >
            {/* Minimal compact card for AMap mode */}
            <button
              onClick={() => navigate(`/spot/${item.spot.id}`)}
              className="flex w-full items-center gap-3 rounded-xl bg-white p-3 text-left shadow-sm ring-1 ring-slate-100 transition-all hover:shadow-md"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-500">
                {i + 1}
              </span>
              <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg">
                <img src={item.spot.photos[0]} alt={item.spot.name} className="h-full w-full object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="text-sm font-semibold text-slate-800">{item.spot.name}</h4>
                <p className="text-xs text-slate-500">{item.spot.sceneTypes[0]}</p>
              </div>
              <span className="rounded-full bg-brand-100 px-2 py-0.5 text-xs font-bold text-brand-700">
                {item.score.finalScore}
              </span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
