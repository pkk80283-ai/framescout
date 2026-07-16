import { useState } from 'react';
import type { MultiStopRoute, RouteOption } from '../../types';
import { formatDistance, formatDuration, getModeLabel } from '../../utils/distance';
import { generateAmapNavUri, saveRoutePlan } from '../../services/routeService';

interface MultiProps {
  type: 'multi';
  route: MultiStopRoute;
}

interface SingleProps {
  type: 'single';
  routes: RouteOption[];
  spotName: string;
  spotLng: number;
  spotLat: number;
}

type Props = MultiProps | SingleProps;

export default function RoutePanel(props: Props) {
  const [saved, setSaved] = useState(false);

  if (props.type === 'single') {
    const route = [...props.routes].sort((a, b) => a.duration - b.duration)[0];
    if (!route) return null;
    return (
      <section className="border-y border-[#E5E5EA] py-5">
        <div className="flex items-end justify-between">
          <div><p className="fs-meta text-[#6E6E77]">Fastest option</p><p className="mt-2 text-[20px] font-medium">{getModeLabel(route.mode)}</p></div>
          <div className="text-right"><p className="text-[24px] font-semibold">{formatDuration(route.duration)}</p><p className="text-[11px] text-[#6E6E77]">{formatDistance(route.distance)}</p></div>
        </div>
        <a href={generateAmapNavUri(props.spotLng, props.spotLat, props.spotName, route.mode)} target="_blank" rel="noreferrer" className="fs-primary mt-5">打开导航</a>
      </section>
    );
  }

  const { route } = props;
  const firstSpot = route.orderedSpots[0];

  return (
    <div>
      <div className="grid grid-cols-2 divide-x divide-[#E5E5EA] border-y border-[#E5E5EA] py-5">
        <div><p className="fs-meta text-[#AEAEB5]">Est. time</p><p className="mt-2 text-[25px] font-semibold tracking-[-0.03em]">{formatDuration(route.totalDuration)}</p></div>
        <div className="pl-5"><p className="fs-meta text-[#AEAEB5]">Distance</p><p className="mt-2 text-[25px] font-semibold tracking-[-0.03em]">{formatDistance(route.totalDistance)}</p></div>
      </div>

      <div className="relative mt-6">
        <div className="absolute bottom-9 left-[35px] top-9 w-px bg-[#D1D1D6]" />
        <ol className="space-y-4">
          {route.orderedSpots.map((item, index) => {
            const nextSegment = route.segments[index];
            return (
              <li key={item.spot.id}>
                <div className="relative flex items-center gap-4">
                  <span className="relative z-10 flex h-[72px] w-[72px] shrink-0 items-center justify-center overflow-hidden rounded-2xl border-[3px] border-white bg-[#F5F5F7] shadow-[0_0_0_1px_#E5E5EA]">
                    <img src={item.spot.photos[0]} alt="" className="h-full w-full object-cover" />
                    <span className="absolute bottom-1 left-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#2F4A3C] px-1 text-[10px] font-semibold text-white">{index + 1}</span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="fs-meta text-[#6E6E77]">Stop {String(index + 1).padStart(2, '0')}</p>
                    <h3 className="mt-1 truncate text-[17px] font-medium">{item.spot.name}</h3>
                    <p className="mt-1 truncate text-[11px] text-[#6E6E77]">停留 15–20 分钟 · 匹配 {item.score.finalScore}</p>
                  </div>
                </div>
                {nextSegment && (
                  <div className="ml-[88px] mt-2 flex h-8 items-center gap-2 text-[11px] text-[#6E6E77]">
                    <span>{nextSegment.mode}</span><span>·</span><span>{formatDuration(nextSegment.duration)}</span><span>·</span><span>{formatDistance(nextSegment.distance)}</span>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </div>

      {firstSpot && (
        <div className="mt-7 grid grid-cols-[1fr_auto] gap-2">
          <a href={generateAmapNavUri(firstSpot.spot.lng, firstSpot.spot.lat, firstSpot.spot.name, 'driving')} target="_blank" rel="noreferrer" className="flex h-12 items-center justify-between rounded-xl bg-[#2F4A3C] px-5 text-[15px] font-medium text-white">
            开始踩点路线 <span aria-hidden="true">↗</span>
          </a>
          <button
            type="button"
            onClick={() => {
              saveRoutePlan(`route_${Date.now()}`, route);
              setSaved(true);
            }}
            className="flex h-12 min-w-12 items-center justify-center rounded-xl border border-[#D1D1D6] px-3 text-[12px] font-medium"
          >
            {saved ? '已保存' : '保存'}
          </button>
        </div>
      )}
    </div>
  );
}
