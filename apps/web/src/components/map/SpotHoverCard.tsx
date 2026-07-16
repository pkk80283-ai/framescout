import type { RecommendedSpot } from '../../types';
import { formatDistance } from '../../utils/distance';
import { haversineDistance } from '../../utils/score';

interface Props {
  item: RecommendedSpot;
  userLng?: number;
  userLat?: number;
}

export default function SpotHoverCard({ item, userLng = 120.1638, userLat = 30.2492 }: Props) {
  const { spot, score, reasons } = item;
  const distance = Math.round(haversineDistance(spot.lng, spot.lat, userLng, userLat));

  const scoreColor =
    score.finalScore >= 90
      ? 'bg-warm-500 text-white'
      : score.finalScore >= 75
        ? 'bg-brand-600 text-white'
        : 'bg-slate-500 text-white';

  return (
    <div className="w-64 overflow-hidden rounded-2xl bg-white/95 shadow-2xl ring-1 ring-black/10 backdrop-blur-md">
      {/* Photo */}
      <div className="relative h-32 overflow-hidden">
        <img
          src={spot.photos[0]}
          alt={spot.name}
          className="h-full w-full object-cover"
        />
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
        {/* Score badge floating */}
        <div
          className={`absolute bottom-3 right-3 rounded-full px-3 py-1 text-sm font-bold ${scoreColor} shadow-lg`}
        >
          {score.finalScore}分
        </div>
        {/* Name on photo */}
        <h3 className="absolute bottom-3 left-3 text-base font-bold text-white drop-shadow-lg">
          {spot.name}
        </h3>
      </div>

      {/* Info */}
      <div className="space-y-2.5 p-3.5">
        {/* Quick stats row */}
        <div className="flex items-center gap-3 text-xs text-slate-500">
          <span className="flex items-center gap-1">
            <span className="text-slate-400">📍</span>
            {formatDistance(distance)}
          </span>
          <span className="text-slate-300">|</span>
          <span className="flex items-center gap-1">
            <span className="text-amber-500">★</span>
            {spot.userRating}
          </span>
          <span className="text-slate-300">|</span>
          <span className="flex items-center gap-1">
            <span className="text-slate-400">🚇</span>
            {spot.transportScore}分
          </span>
        </div>

        {/* Match reasons */}
        {reasons.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {reasons.slice(0, 3).map((r, i) => (
              <span
                key={i}
                className="inline-flex items-center rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-medium text-brand-700"
              >
                {r.length > 15 ? r.slice(0, 15) + '…' : r}
              </span>
            ))}
          </div>
        )}

        {/* Suitable for */}
        <div className="flex flex-wrap gap-1">
          {spot.suitableFor.slice(0, 3).map((s) => (
            <span
              key={s}
              className="inline-flex items-center rounded-md bg-warm-50 px-2 py-0.5 text-[10px] font-medium text-warm-700"
            >
              {s}
            </span>
          ))}
        </div>

        {/* Scene type chip */}
        <div className="flex items-center gap-1.5">
          <span className="chip text-[10px]">{spot.sceneTypes[0]}</span>
          {spot.sceneTypes[1] && (
            <span className="text-[10px] text-slate-400">{spot.sceneTypes[1]}</span>
          )}
        </div>
      </div>
    </div>
  );
}
