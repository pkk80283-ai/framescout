import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { HangzhouSpot, SceneAnalysis } from '../../types';
import { buildDepartureMatchTags, estimateTravelMinutes, getDepartureDistance } from '../../utils/departure';
import { formatDistance } from '../../utils/distance';

interface ShootingDepartureCardProps {
  open: boolean;
  location: HangzhouSpot | null;
  matchScore?: number;
  analysis: SceneAnalysis | null;
  onClose: () => void;
  navigationUrl: string;
}

type CopyState = 'idle' | 'success' | 'error';

export default function ShootingDepartureCard({
  open,
  location,
  matchScore,
  analysis,
  onClose,
  navigationUrl,
}: ShootingDepartureCardProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const copyTimerRef = useRef<number>();
  const [copyState, setCopyState] = useState<CopyState>('idle');

  useEffect(() => {
    if (!open) return;

    const previouslyFocused = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !dialogRef.current) return;

      const focusable = [...dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
      )];
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [onClose, open]);

  useEffect(() => () => {
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
  }, []);

  if (!location) return null;

  const distance = getDepartureDistance(location);
  const estimatedMinutes = estimateTravelMinutes(distance);
  const matchedTags = buildDepartureMatchTags(analysis, location);
  const advice = [
    { label: '推荐入口', value: location.entrance },
    { label: '建议机位', value: location.shootingSpot },
    { label: '最佳时间', value: location.bestTime },
    { label: '现场提示', value: location.crowdTip },
  ].filter((item): item is { label: string; value: string } => Boolean(item.value?.trim()));

  async function handleCopyAddress() {
    try {
      if (!location) throw new Error('Location unavailable');
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard API unavailable');
      await navigator.clipboard.writeText(location.address);
      setCopyState('success');
    } catch (error) {
      console.error('[FrameScout] 复制地点地址失败', error);
      setCopyState('error');
    }

    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopyState('idle'), 2200);
  }

  function handleOpenNavigation() {
    window.open(navigationUrl, '_blank', 'noopener,noreferrer');
  }

  return createPortal(
    <div
      className={`fixed inset-0 z-[100] flex items-end justify-center bg-black/45 px-0 transition-[opacity,visibility] duration-300 ease-out sm:items-center sm:p-6 ${
        open ? 'visible pointer-events-auto opacity-100' : 'invisible pointer-events-none opacity-0'
      }`}
      aria-hidden={!open}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="shooting-departure-title"
        tabIndex={-1}
        className={`relative flex max-h-[88dvh] w-full flex-col overflow-hidden rounded-t-[28px] bg-white text-[#1A1A1E] shadow-[0_-16px_60px_rgba(0,0,0,0.22)] outline-none transition-[transform,opacity] duration-300 ease-out sm:max-w-[580px] sm:rounded-[28px] sm:shadow-[0_24px_80px_rgba(0,0,0,0.26)] ${
          open ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0 sm:translate-y-3'
        }`}
      >
        <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-[#D1D1D6] sm:hidden" aria-hidden="true" />

        <header className="flex shrink-0 items-center justify-between px-5 pb-4 pt-4 sm:px-7 sm:pt-6">
          <div>
            <p className="fs-meta text-[#2F4A3C]">Ready to shoot</p>
            <h2 id="shooting-departure-title" className="mt-1.5 text-[24px] font-semibold tracking-[-0.03em]">拍摄出发卡</h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F5F5F7] text-[22px] leading-none text-[#6E6E77]"
            aria-label="关闭拍摄出发卡"
          >
            ×
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5 sm:px-7">
          <section className="grid grid-cols-[92px_1fr] gap-4 rounded-[20px] bg-[#F5F5F7] p-3 sm:grid-cols-[112px_1fr]">
            {location.photos[0] && (
              <img src={location.photos[0]} alt={location.name} className="h-[112px] w-[92px] rounded-2xl object-cover sm:w-[112px]" />
            )}
            <div className="min-w-0 py-1">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="fs-meta text-[#6E6E77]">Destination</p>
                  <h3 className="mt-2 truncate text-[20px] font-semibold tracking-[-0.02em]">{location.name}</h3>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-[28px] font-semibold leading-7 text-[#FF9F0A]">{matchScore ?? '—'}</p>
                  <p className="fs-meta mt-1 text-[#AEAEB5]">Match</p>
                </div>
              </div>
              <p className="mt-3 line-clamp-2 text-[12px] leading-[18px] text-[#6E6E77]">{location.address}</p>
            </div>
          </section>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-[#F8F8FA] px-4 py-3">
              <p className="fs-meta text-[#AEAEB5]">距离</p>
              <p className="mt-1.5 text-[17px] font-medium">{formatDistance(distance)}</p>
            </div>
            <div className="rounded-2xl bg-[#F8F8FA] px-4 py-3">
              <p className="fs-meta text-[#AEAEB5]">预计出行</p>
              <p className="mt-1.5 text-[17px] font-medium">约 {estimatedMinutes} 分钟</p>
            </div>
          </div>

          {matchedTags.length > 0 && (
            <section className="mt-6">
              <p className="fs-meta text-[#6E6E77]">匹配摘要</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {matchedTags.map((tag) => (
                  <span key={tag} className="inline-flex h-8 items-center rounded-full bg-[#EEF3F0] px-3 text-[12px] font-medium text-[#2F4A3C]">{tag}</span>
                ))}
              </div>
            </section>
          )}

          <section className="mt-6">
            <p className="fs-meta text-[#6E6E77]">拍摄建议</p>
            <dl className="mt-3 divide-y divide-[#E5E5EA] rounded-[20px] bg-[#F8F8FA] px-4">
              {advice.map((item) => (
                <div key={item.label} className="grid grid-cols-[72px_1fr] gap-3 py-3.5">
                  <dt className="text-[12px] font-medium text-[#2F4A3C]">{item.label}</dt>
                  <dd className="text-[12px] leading-[18px] text-[#6E6E77]">{item.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <footer className="relative grid shrink-0 grid-cols-[0.82fr_1.18fr] gap-2 border-t border-[#E5E5EA] bg-white px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-4 sm:px-7 sm:pb-6">
          {copyState !== 'idle' && (
            <div
              role="status"
              className="absolute -top-12 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#1A1A1E] px-4 py-2 text-[12px] font-medium text-white shadow-lg"
            >
              {copyState === 'success' ? '地址已复制' : '复制失败，请手动复制地址'}
            </div>
          )}
          <button type="button" onClick={handleCopyAddress} className="h-12 rounded-xl bg-[#F5F5F7] px-3 text-[14px] font-medium text-[#1A1A1E]">
            复制地址
          </button>
          <button type="button" onClick={handleOpenNavigation} className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[#2F4A3C] px-3 text-[14px] font-medium text-white">
            打开高德导航 <span aria-hidden="true">↗</span>
          </button>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
