import type { RecommendedSpot } from '../../types';
import { getMarkerSize } from '../../utils/score';

interface Props {
  item: RecommendedSpot;
  rank?: number;
  isHovered?: boolean;
  onClick?: () => void;
  onHover?: () => void;
  onLeave?: () => void;
}

const SIZE_MAP = {
  lg: { outer: 52, inner: 32, ring: 10, glow: 28 },
  md: { outer: 40, inner: 24, ring: 8, glow: 20 },
  sm: { outer: 30, inner: 18, ring: 5, glow: 14 },
  hidden: { outer: 0, inner: 0, ring: 0, glow: 0 },
};

const SCORE_COLORS = {
  lg: {
    glow: 'rgba(241,148,51,0.5)',
    ring: 'rgba(241,148,51,0.25)',
    dot: 'bg-warm-500',
    badge: 'bg-warm-600',
  },
  md: {
    glow: 'rgba(94,122,91,0.45)',
    ring: 'rgba(94,122,91,0.22)',
    dot: 'bg-brand-600',
    badge: 'bg-brand-700',
  },
  sm: {
    glow: 'rgba(100,116,139,0.35)',
    ring: 'rgba(100,116,139,0.18)',
    dot: 'bg-slate-500',
    badge: 'bg-slate-600',
  },
};

export default function SpotMarker({ item, rank, isHovered, onClick, onHover, onLeave }: Props) {
  const markerSize = getMarkerSize(item.score.finalScore);
  if (markerSize === 'hidden') return null;

  const { outer, inner, ring, glow } = SIZE_MAP[markerSize];
  const colors = SCORE_COLORS[markerSize];
  const scale = isHovered ? 1.2 : 1;
  const isLg = markerSize === 'lg';

  return (
    <button
      onClick={onClick}
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      className="group relative flex items-center justify-center transition-all duration-300 ease-out"
      style={{
        width: outer + glow * 2,
        height: outer + glow * 2,
        transform: `scale(${scale})`,
        zIndex: isHovered ? 30 : isLg ? 20 : 10,
      }}
      title={`${item.spot.name} · ${item.score.finalScore}分`}
    >
      {/* Outer glow aura */}
      <div
        className={`absolute rounded-full transition-all duration-500 ${isLg ? 'glow-pulse-lg' : 'glow-pulse'}`}
        style={{
          width: outer + glow * 2,
          height: outer + glow * 2,
          background: `radial-gradient(circle, ${colors.glow} 0%, transparent 70%)`,
          opacity: isHovered ? 1 : 0.6,
        }}
      />

      {/* Pulsing ring */}
      <div
        className="absolute rounded-full border-2 transition-all duration-300"
        style={{
          width: outer,
          height: outer,
          borderColor: colors.ring.replace('0.25', '0.4').replace('0.22', '0.35').replace('0.18', '0.3'),
          animation: isLg ? 'marker-pulse 2s ease-in-out infinite' : 'none',
        }}
      />

      {/* Solid ring */}
      <div
        className="absolute rounded-full border-[3px] transition-all duration-300"
        style={{
          width: inner + ring,
          height: inner + ring,
          borderColor: colors.glow.replace('0.5', '0.35').replace('0.45', '0.3').replace('0.35', '0.25'),
          boxShadow: isHovered
            ? `0 0 ${glow}px ${colors.glow}`
            : `0 0 ${glow * 0.5}px ${colors.glow.replace('0.5', '0.2').replace('0.45', '0.18').replace('0.35', '0.12')}`,
        }}
      />

      {/* Inner dot */}
      <div
        className={`relative rounded-full ${colors.dot} flex items-center justify-center shadow-lg transition-all duration-300`}
        style={{
          width: inner,
          height: inner,
          boxShadow: isHovered
            ? `0 0 ${glow * 0.8}px ${colors.glow.replace('0.5', '0.7').replace('0.45', '0.6').replace('0.35', '0.5')}`
            : '0 2px 8px rgba(0,0,0,0.3)',
        }}
      >
        {/* Inner highlight dot */}
        <div
          className="rounded-full bg-white/60"
          style={{ width: inner * 0.3, height: inner * 0.3 }}
        />
      </div>

      {/* Score badge (only for lg and md) */}
      {markerSize !== 'sm' && (
        <span
          className={`absolute -bottom-1 rounded-full px-2 py-0.5 text-[10px] font-bold text-white shadow-md transition-all duration-300 ${colors.badge}`}
          style={{
            fontSize: markerSize === 'lg' ? '11px' : '10px',
            opacity: isHovered ? 1 : 0.85,
          }}
        >
          {item.score.finalScore}
        </span>
      )}

      {/* Rank badge (small, top-right) */}
      {rank !== undefined && markerSize !== 'sm' && (
        <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-slate-900/70 text-[9px] font-bold text-white backdrop-blur-sm">
          {rank}
        </span>
      )}
    </button>
  );
}

export { getMarkerSize };
