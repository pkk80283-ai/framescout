import { useMemo, useRef, useState } from 'react';
import type { RecommendedSpot } from '../../types';

interface Props {
  spots: RecommendedSpot[];
  selectedId: string;
  onSelect: (id: string) => void;
  children: React.ReactNode;
}

const STAR_POINTS = [
  [7, 13], [15, 31], [25, 18], [33, 8], [43, 26], [53, 12], [64, 32], [74, 17], [84, 9], [93, 28],
  [5, 54], [19, 68], [31, 48], [48, 62], [62, 51], [77, 69], [89, 52], [96, 76], [11, 88], [57, 85],
];

const MARKER_LAYOUT = [[32, 36], [47, 28], [62, 37], [40, 52], [58, 55], [71, 48], [30, 66]];

export default function GlobeView({ spots, selectedId, onSelect, children }: Props) {
  const dragStart = useRef<number | null>(null);
  const [rotation, setRotation] = useState(0);
  const [dragging, setDragging] = useState(false);

  const markerPositions = useMemo(() => spots.slice(0, 7).map((item, index) => ({
    item,
    x: MARKER_LAYOUT[index][0],
    y: MARKER_LAYOUT[index][1],
  })), [spots]);

  return (
    <div
      className="relative h-full min-h-0 overflow-hidden bg-[#0A0A0F]"
      onPointerDown={(event) => {
        dragStart.current = event.clientX;
        setDragging(true);
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (dragStart.current === null) return;
        const delta = event.clientX - dragStart.current;
        setRotation((value) => value + delta * 0.2);
        dragStart.current = event.clientX;
      }}
      onPointerUp={() => {
        dragStart.current = null;
        setDragging(false);
      }}
      onPointerCancel={() => {
        dragStart.current = null;
        setDragging(false);
      }}
    >
      <div aria-hidden="true" className="absolute inset-0">
        {STAR_POINTS.map(([left, top], index) => (
          <span key={`${left}-${top}`} className="fs-star absolute h-px w-px rounded-full bg-white" style={{ left: `${left}%`, top: `${top}%`, animationDelay: `${index * 170}ms` }} />
        ))}
      </div>

      <div className="absolute left-1/2 top-[43%] h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2">
        <div className={`fs-globe relative h-full w-full rounded-full ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}>
          <div className="absolute inset-[8px] overflow-hidden rounded-full border border-[#4B6380]/45 bg-[radial-gradient(circle_at_38%_30%,#29415a_0%,#101d2c_42%,#080d15_73%)] shadow-[0_0_90px_rgba(58,126,174,0.25),inset_-70px_-34px_90px_rgba(0,0,0,0.8)]">
            <svg aria-hidden="true" viewBox="0 0 560 560" className="h-full w-full" style={{ transform: `rotate(${rotation * 0.05}deg)` }}>
              <defs><clipPath id="globe-clip"><circle cx="280" cy="280" r="271" /></clipPath></defs>
              <g clipPath="url(#globe-clip)" fill="none" stroke="#78A2BD" strokeOpacity=".18" strokeWidth="1">
                <ellipse cx="280" cy="280" rx="205" ry="270" />
                <ellipse cx="280" cy="280" rx="106" ry="270" />
                <ellipse cx="280" cy="280" rx="270" ry="80" />
                <ellipse cx="280" cy="280" rx="270" ry="164" />
                <path d="M10 280h540" />
              </g>
              <g clipPath="url(#globe-clip)" fill="#284F51" fillOpacity=".82" stroke="#7FC0B3" strokeOpacity=".22" strokeWidth="1.3">
                <path d="M102 137c44-32 97-44 137-31 22 7 31 25 50 33 17 7 36-4 53 6 20 12 23 39 9 57-10 13-28 16-37 30-14 22 2 49-10 70-10 18-35 25-55 18-21-7-34-27-56-32-23-5-49 7-68-7-17-13-12-39-29-52-17-12-40-6-51-23-13-20 18-49 57-69Z" />
                <path d="M360 218c28-21 71-20 93 7 16 20 6 45 18 67 9 17 30 25 31 45 2 25-28 37-50 33-30-6-49-30-73-46-17-12-42-18-46-40-4-23 11-52 27-66Z" />
                <path d="M189 369c24-17 59-15 76 7 14 18 5 43-10 59-15 17-38 32-60 22-20-9-28-35-22-55 3-14 7-25 16-33Z" />
              </g>
              <path d="M198 316C246 283 309 259 370 244" fill="none" stroke="#FF9F0A" strokeOpacity=".78" strokeWidth="2" strokeDasharray="4 7" />
            </svg>

            <div className="absolute inset-0" style={{ transform: `translateX(${rotation * 0.16}px)` }}>
              {markerPositions.map(({ item, x, y }, index) => {
                const selected = item.spot.id === selectedId;
                return (
                  <button
                    type="button"
                    key={item.spot.id}
                    onPointerDown={(event) => event.stopPropagation()}
                    onClick={() => onSelect(item.spot.id)}
                    aria-label={`选择 ${item.spot.name}`}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-all ${selected ? 'z-20 h-8 w-8 border-[7px] border-white bg-[#FF9F0A] shadow-[0_0_0_4px_rgba(255,159,10,.3),0_0_24px_rgba(255,159,10,.8)]' : 'z-10 h-4 w-4 border-[4px] border-[#0A0A0F] bg-[#F5F5F7] shadow-[0_0_0_1px_rgba(255,255,255,.45)]'}`}
                    style={{ left: `${x}%`, top: `${y}%` }}
                  >
                    {selected && <span className="absolute left-1/2 top-9 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/70 px-2 py-1 text-[9px] font-medium text-white">{item.spot.name}</span>}
                    <span className="sr-only">{index + 1}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div aria-hidden="true" className="absolute bottom-4 left-[11%] right-[11%] h-5 rounded-[50%] bg-[#79BFE8]/10 blur-xl" />
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-4 bottom-2 z-30">
        <div
          key={selectedId}
          className="pointer-events-auto fs-reveal"
          onPointerDown={(event) => event.stopPropagation()}
        >
          {children}
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-[216px] left-4 z-30">
        <p className="fs-meta text-white/35">{dragging ? 'GLOBE / ROTATE MID' : 'CARD / CONTENT UPDATED'}</p>
      </div>
    </div>
  );
}
