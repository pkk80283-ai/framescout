import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
  tone?: 'light' | 'dark';
  className?: string;
}

export default function AppShell({ children, tone = 'light', className = '' }: Props) {
  return (
    <section
      className={`w-full overflow-x-hidden ${tone === 'dark' ? 'bg-[#0A0A0F] text-[#F5F5F7]' : 'bg-white text-[#1A1A1E]'} ${className}`}
    >
      {children}
    </section>
  );
}
