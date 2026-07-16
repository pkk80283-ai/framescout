import type { ReactNode } from 'react';

interface Props {
  eyebrow: string;
  subline?: string;
  trailing?: ReactNode;
  onBack?: () => void;
  backSize?: 'small' | 'large';
}

export default function EditorialTopBar({
  eyebrow,
  subline,
  trailing,
  onBack,
  backSize = 'large',
}: Props) {
  const size = backSize === 'small' ? 'h-8 w-8 border border-[#E5E5EA] bg-white text-[#1A1A1E]' : 'h-11 w-11 bg-[#1A1A1E] text-white';

  return (
    <header className="flex h-14 items-center justify-between border-b border-[#E5E5EA] px-4">
      <div className="flex min-w-0 items-center gap-3">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className={`flex shrink-0 items-center justify-center rounded-full ${size}`}
            aria-label="返回"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="m15 18-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        )}
        <div className="min-w-0">
          <p className="fs-meta truncate text-[#1A1A1E]">{eyebrow}</p>
          {subline && <p className="fs-meta truncate text-[#6E6E77]">{subline}</p>}
        </div>
      </div>
      {trailing && <div className="shrink-0">{trailing}</div>}
    </header>
  );
}
