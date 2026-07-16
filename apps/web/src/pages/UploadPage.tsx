import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppShell from '../components/layout/AppShell';
import ImageUploader from '../components/upload/ImageUploader';
import { analyzeImages } from '../services/analyzeService';

export default function UploadPage() {
  const navigate = useNavigate();
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleStart() {
    if (files.length < 3) {
      setError('请至少选择 3 张照片');
      return;
    }

    setError(null);
    setIsAnalyzing(true);
    try {
      const analysis = await analyzeImages(files);
      const analysisJson = JSON.stringify(analysis);
      const previewJson = JSON.stringify(previews);
      sessionStorage.setItem('framescour_analysis', analysisJson);
      localStorage.setItem('framescour_analysis', analysisJson);
      sessionStorage.setItem('framescour_previews', previewJson);
      localStorage.setItem('framescour_previews', previewJson);
      navigate('/analysis');
    } catch {
      setError('分析失败，请稍后重试');
    } finally {
      setIsAnalyzing(false);
    }
  }

  return (
    <AppShell className="min-h-full">
      <div className="fs-page-pad flex min-h-[calc(100dvh-72px)] flex-col py-6">
        <header className="border-b border-[#E5E5EA] pb-6">
          <p className="fs-meta text-[#6E6E77]">FrameScout · 01</p>
          <h1 className="mt-3 max-w-[330px] text-[32px] font-semibold leading-[36px] tracking-[-0.035em]">
            从你的照片，找到下一个拍摄地点。
          </h1>
          <p className="fs-body mt-3 max-w-[340px]">
            上传 3–9 张参考照片。AI 会提取画面语言，并在杭州地点库中寻找最接近的现场。
          </p>
        </header>

        <div className="mt-6">
          <ImageUploader
            files={files}
            previews={previews}
            onFilesChange={(nextFiles, nextPreviews) => {
              setFiles(nextFiles);
              setPreviews(nextPreviews);
              setError(null);
            }}
          />
        </div>

        {error && <p className="mt-3 text-[13px] leading-5 text-[#D74A4A]" role="alert">{error}</p>}

        <div className="mt-auto pt-6">
          <button
            type="button"
            onClick={handleStart}
            disabled={files.length < 3 || isAnalyzing}
            className="fs-primary"
          >
            {isAnalyzing ? '正在读取画面特征…' : '开始 AI 场景分析'}
            {!isAnalyzing && <span aria-hidden="true">→</span>}
          </button>
          <div className="mt-4 flex items-start justify-between gap-4 border-t border-[#E5E5EA] pt-4">
            <p className="fs-meta text-[#AEAEB5]">JPG · PNG · WEBP</p>
            <p className="max-w-[205px] text-right text-[11px] leading-[16px] text-[#AEAEB5]">
              本阶段使用本地 Mock 分析，不会上传到真实后端。
            </p>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
