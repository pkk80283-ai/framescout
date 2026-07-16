import type { SpotScore as SpotScoreType } from '../../types';

interface Props {
  score: SpotScoreType;
}

const DIMENSIONS: { key: keyof SpotScoreType; label: string }[] = [
  { key: 'sceneMatch', label: '场景契合' },
  { key: 'elementMatch', label: '元素匹配' },
  { key: 'distanceScore', label: '距离便利' },
  { key: 'transportBonus', label: '交通可达' },
  { key: 'opennessBonus', label: '空间开放' },
  { key: 'timeBonus', label: '时间适配' },
];

export default function SpotScore({ score }: Props) {
  return (
    <div className="divide-y divide-[#E5E5EA] border-y border-[#E5E5EA]">
      {DIMENSIONS.map(({ key, label }, index) => (
        <div key={key} className="grid min-h-[54px] grid-cols-[32px_1fr_auto] items-center gap-3">
          <span className="fs-meta text-[#AEAEB5]">{String(index + 1).padStart(2, '0')}</span>
          <span className="text-[13px] text-[#6E6E77]">{label}</span>
          <span className="text-[18px] font-medium tabular-nums">{Math.min(100, Math.max(0, Math.round((score[key] as number) * 100)))}</span>
        </div>
      ))}
    </div>
  );
}
