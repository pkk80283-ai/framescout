import type { RecommendedSpot } from '../../types';

interface Props {
  item: RecommendedSpot;
  onClick?: () => void;
  onPlanRoute?: () => void;
  onHover?: () => void;
  onLeave?: () => void;
  compact?: boolean;
  rank?: number;
  highlighted?: boolean;
  variant?: 'default' | 'candidate' | 'foreground';
  selected?: boolean;
}

export default function SpotCard({
  item,
  onClick,
  onPlanRoute,
  onHover,
  onLeave,
  compact,
  rank,
  highlighted,
  variant = compact ? 'candidate' : 'default',
  selected = highlighted,
}: Props) {
  const { spot, score, reasons } = item;

  if (variant === 'foreground') {
    return (
      <article className="overflow-hidden rounded-[22px] bg-white text-[#1A1A1E] shadow-[0_18px_44px_rgba(0,0,0,0.28)]">
        <div className="grid grid-cols-[112px_1fr] gap-4 p-4 pb-3">
          <img src={spot.photos[0]} alt={spot.name} className="h-[112px] w-[112px] rounded-2xl object-cover" />
          <div className="min-w-0 py-1">
            <div className="flex items-start justify-between gap-2">
              <p className="fs-meta text-[#6E6E77]">{rank ? `0${rank}` : 'TOP'} · MATCH</p>
              <p className="text-[22px] font-semibold leading-6 text-[#FF9F0A]">{score.finalScore}</p>
            </div>
            <h2 className="mt-3 truncate text-[23px] font-semibold leading-7 tracking-[-0.03em]">{spot.name}</h2>
            <p className="mt-1 line-clamp-2 text-[12px] leading-[17px] text-[#6E6E77]">{reasons[0] ?? spot.description}</p>
          </div>
        </div>
        <div className="flex h-[60px] items-center justify-between border-t border-[#E5E5EA] px-4">
          <div className="min-w-0">
            <p className="fs-meta truncate text-[#6E6E77]">{spot.sceneTypes[0]} · {spot.bestTime.split('|')[0]}</p>
            <p className="mt-1 truncate text-[11px] text-[#AEAEB5]">{spot.address}</p>
          </div>
          <div className="ml-3 flex shrink-0 gap-2">
            {onPlanRoute && (
              <button type="button" onClick={onPlanRoute} className="flex h-9 items-center rounded-full bg-[#EEF3F0] px-3 text-[12px] font-medium text-[#2F4A3C]">
                规划路线
              </button>
            )}
            <button type="button" onClick={onClick} className="flex h-9 items-center rounded-full bg-[#1A1A1E] px-3 text-[12px] font-medium text-white">
              详情&nbsp; →
            </button>
          </div>
        </div>
      </article>
    );
  }

  if (variant === 'candidate') {
    return (
      <button
        type="button"
        onClick={onClick}
        onMouseEnter={onHover}
        onMouseLeave={onLeave}
        aria-pressed={selected}
        className="flex min-h-[72px] w-full items-center gap-3 border-b border-[#E5E5EA] py-2 text-left"
      >
        <img src={spot.photos[0]} alt="" className="h-14 w-14 shrink-0 rounded-xl object-cover" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[14px] font-medium">{spot.name}</span>
          <span className="mt-1 block truncate text-[11px] leading-4 text-[#6E6E77]">{spot.sceneTypes[0]} · 推荐 {score.finalScore}</span>
        </span>
        <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[14px] ${selected ? 'border-[#2F4A3C] bg-[#2F4A3C] text-white' : 'border-[#D1D1D6] text-[#6E6E77]'}`}>
          {selected ? '✓' : '+'}
        </span>
      </button>
    );
  }

  return (
    <button type="button" onClick={onClick} onMouseEnter={onHover} onMouseLeave={onLeave} className="flex w-full gap-4 border-b border-[#E5E5EA] py-4 text-left">
      <img src={spot.photos[0]} alt={spot.name} className="h-20 w-20 shrink-0 rounded-xl object-cover" />
      <span className="min-w-0 flex-1">
        <span className="fs-meta text-[#6E6E77]">{rank ? String(rank).padStart(2, '0') : 'SPOT'} · {score.finalScore}</span>
        <span className="mt-2 block truncate text-[17px] font-medium">{spot.name}</span>
        <span className="mt-1 line-clamp-2 text-[12px] leading-[17px] text-[#6E6E77]">{spot.description}</span>
      </span>
    </button>
  );
}
