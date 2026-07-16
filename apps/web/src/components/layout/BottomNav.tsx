import { useLocation, useNavigate } from 'react-router-dom';

type NavKey = 'upload' | 'analysis' | 'map' | 'route';

const NAV_ITEMS: { key: NavKey; path: string; label: string }[] = [
  { key: 'upload', path: '/', label: '上传' },
  { key: 'analysis', path: '/analysis', label: '分析' },
  { key: 'map', path: '/map', label: '地图' },
  { key: 'route', path: '/route', label: '路线' },
];

function NavIcon({ name }: { name: NavKey }) {
  const common = 'h-[18px] w-[18px]';
  if (name === 'upload') {
    return <svg aria-hidden="true" className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M12 15V4m0 0L8 8m4-4 4 4" strokeLinecap="round" strokeLinejoin="round" /><path d="M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4" strokeLinecap="round" /></svg>;
  }
  if (name === 'analysis') {
    return <svg aria-hidden="true" className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="m12 3 1.1 3.4L16.5 7.5l-3.4 1.1L12 12l-1.1-3.4-3.4-1.1 3.4-1.1L12 3Z" /><path d="m18.5 13 .7 2.3 2.3.7-2.3.7-.7 2.3-.7-2.3-2.3-.7 2.3-.7.7-2.3ZM6 13l.8 2.5 2.4.8-2.4.8L6 19.5l-.8-2.4-2.4-.8 2.4-.8L6 13Z" /></svg>;
  }
  if (name === 'map') {
    return <svg aria-hidden="true" className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="m3.5 6.5 5-2.5 7 2.5 5-2.5v13.5l-5 2.5-7-2.5-5 2.5V6.5Z" strokeLinejoin="round" /><path d="M8.5 4v13.5M15.5 6.5V20" /></svg>;
  }
  return <svg aria-hidden="true" className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="6" cy="18" r="2" /><circle cx="18" cy="6" r="2" /><path d="M8 18h5a5 5 0 0 0 5-5V8M6 16V8a2 2 0 0 1 2-2h3" strokeLinecap="round" /></svg>;
}

function activeKey(pathname: string): NavKey {
  if (pathname === '/' || pathname.startsWith('/upload')) return 'upload';
  if (pathname.startsWith('/analysis')) return 'analysis';
  if (pathname.startsWith('/route')) return 'route';
  return 'map';
}

export default function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const active = activeKey(location.pathname);
  const isMap = location.pathname.startsWith('/map');
  const isUpload = active === 'upload';
  const height = isUpload ? 'h-[72px]' : isMap ? 'h-[58px]' : 'h-[60px]';

  return (
    <nav
      className={`relative z-50 flex w-full shrink-0 border-t pb-[env(safe-area-inset-bottom)] ${height} ${isMap ? 'border-white/10 bg-[#0A0A0F]' : 'border-[#E5E5EA] bg-white'}`}
      aria-label="主导航"
    >
      {NAV_ITEMS.map((item) => {
        const selected = item.key === active;
        return (
          <button
            key={item.key}
            type="button"
            onClick={() => navigate(item.path)}
            aria-current={selected ? 'page' : undefined}
            className={`relative flex flex-1 flex-col items-center justify-center gap-[3px] border-t-2 text-sm ${selected ? 'border-[#2997FF] text-[#2997FF]' : `border-transparent ${isMap ? 'text-[#636369]' : 'text-[#AEAEB5]'}`}`}
          >
            <NavIcon name={item.key} />
            <span className="text-[14px] leading-[17px]">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
