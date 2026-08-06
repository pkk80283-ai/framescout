import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppShell from '../components/layout/AppShell';
import EditorialTopBar from '../components/layout/EditorialTopBar';
import type { SceneAnalysis } from '../types';

const ANALYSIS_ROWS = ['识别场景类型', '提取视觉元素', '理解空间结构', '生成地点线索'];

function readStored<T>(key: string): T | null {
  const raw = sessionStorage.getItem(key) ?? localStorage.getItem(key);
  if (!raw) return null;
  sessionStorage.setItem(key, raw);
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function TagSection({ index, title, items }: { index: string; title: string; items: string[] }) {
  return (
    <section>
      <div className="fs-section-head">
        <p className="fs-meta text-[#6E6E77]">{index}</p>
        <h2 className="text-[15px] font-medium leading-5">{title}</h2>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {items.map((item) => <span key={item} className="fs-tag">{item}</span>)}
      </div>
    </section>
  );
}

export default function AnalysisPage() {
  const navigate = useNavigate();
  const [analysis, setAnalysis] = useState<SceneAnalysis | null>(null);
  const [previews, setPreviews] = useState<string[]>([]);

  useEffect(() => {
    const storedAnalysis = readStored<SceneAnalysis>('framescour_analysis');
    if (!storedAnalysis) {
      navigate('/upload', { replace: true });
      return;
    }
    setAnalysis(storedAnalysis);
    setPreviews(readStored<string[]>('framescour_previews') ?? []);
  }, [navigate]);

  if (!analysis) {
    return <AppShell className="min-h-[calc(100dvh-60px)]"><div /></AppShell>;
  }

  const isFallback = analysis.analysisMode === 'fallback';

  return (
    <AppShell className="min-h-full">
      <EditorialTopBar eyebrow="AI SCENE ANALYSIS" subline={isFallback ? '02 · BASIC' : '02 · COMPLETE'} onBack={() => navigate('/upload')} backSize="small" />
      <article className="fs-page-pad py-8 pb-10">
        <p className="fs-meta text-[#2997FF]">{isFallback ? 'Basic analysis' : 'Analysis complete'}</p>
        <h1 className="mt-3 text-[32px] font-semibold leading-[36px] tracking-[-0.035em]">
          你的画面偏好，已经被拆成可搜索的地点线索。
        </h1>
        <p className="fs-body mt-4">{analysis.recommendationHint}</p>

        {isFallback && (
          <section className="mt-5 rounded-2xl border border-[#CDE5D7] bg-[#F1F8F4] px-4 py-3" role="status">
            <p className="text-[14px] font-medium text-[#2F4A3C]">已启用基础分析模式</p>
            <p className="mt-1 text-[12px] leading-[18px] text-[#567061]">
              画面已完成基础分析，推荐结果来自亮度、色调与构图特征。
            </p>
          </section>
        )}

        {previews.length > 0 && (
          <section className="mt-8 border-y border-[#E5E5EA] py-4">
            <div className="flex items-center gap-3 overflow-x-auto">
              {previews.map((src, index) => (
                <img key={`${src}-${index}`} src={src} alt={`分析样片 ${index + 1}`} className="h-[72px] w-[72px] shrink-0 rounded-xl object-cover" />
              ))}
              <div className="ml-auto min-w-[76px] text-right">
                <p className="text-[28px] font-semibold leading-8">{previews.length}</p>
                <p className="fs-meta mt-1 text-[#AEAEB5]">Samples</p>
              </div>
            </div>
          </section>
        )}

        <section className="mt-8">
          <div className="fs-section-head">
            <p className="fs-meta text-[#6E6E77]">Process</p>
            <p className="fs-meta text-[#2997FF]">4 / 4</p>
          </div>
          <div className="divide-y divide-[#E5E5EA]">
            {ANALYSIS_ROWS.map((row, index) => (
              <div key={row} className="flex h-12 items-center justify-between">
                <span className="text-[13px] text-[#6E6E77]">{String(index + 1).padStart(2, '0')} · {row}</span>
                <span className="text-[12px] font-medium text-[#2997FF]">完成</span>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-8 space-y-8">
          <TagSection index="01" title="场景类型" items={analysis.sceneTypes} />
          <TagSection index="02" title="背景元素" items={analysis.backgroundElements} />
          <TagSection index="03" title="建筑" items={analysis.architecture} />
          <TagSection index="04" title="地形" items={analysis.terrain} />
          <TagSection index="05" title="植被" items={analysis.vegetation} />
          <TagSection index="06" title="光线" items={analysis.lighting} />
          <TagSection index="07" title="色调" items={analysis.colorTone} />
          <TagSection index="08" title="空间特征" items={analysis.spatialFeatures} />
          <TagSection index="09" title="推荐风格" items={analysis.recommendedStyles} />
        </div>

        <section className="mt-8 border-t border-[#E5E5EA] pt-6">
          <p className="fs-meta text-[#6E6E77]">Next step</p>
          <p className="mt-3 text-[20px] font-medium leading-[26px] tracking-[-0.02em]">
            去地图上查看与这些特征最匹配的摄影地点。
          </p>
          <button type="button" onClick={() => navigate('/map')} className="mt-5 flex h-12 w-full items-center justify-between rounded-xl bg-[#1A1A1E] px-5 text-[15px] font-medium text-white">
            查看 Globe 推荐
            <span aria-hidden="true">↗</span>
          </button>
        </section>
      </article>
    </AppShell>
  );
}
