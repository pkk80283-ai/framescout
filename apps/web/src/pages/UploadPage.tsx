import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppShell from '../components/layout/AppShell';
import ImageUploader from '../components/upload/ImageUploader';
import {
  AnalysisCompressionError,
  analyzeImage,
} from '../services/analyzeService';
import { getRecommendations } from '../services/recommendService';

export default function UploadPage() {
  const navigate = useNavigate();
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleStart() {
    if (files.length !== 1 || isAnalyzing) {
      if (files.length !== 1) setError('请上传 1 张照片');
      return;
    }

    setError(null);
    setIsAnalyzing(true);
    try {
      const analysis = await analyzeImage(files[0]);
      const recommendations = await getRecommendations(analysis);
      const analysisJson = JSON.stringify(analysis);
      const previewJson = JSON.stringify(previews);
      const recommendationsJson = JSON.stringify(recommendations);
      sessionStorage.setItem('framescour_analysis', analysisJson);
      localStorage.setItem('framescour_analysis', analysisJson);
      sessionStorage.setItem('framescour_previews', previewJson);
      localStorage.setItem('framescour_previews', previewJson);
      sessionStorage.setItem('framescour_recommendations', recommendationsJson);
      localStorage.setItem('framescour_recommendations', recommendationsJson);
      navigate('/analysis');
    } catch (caughtError) {
      console.error('[FrameScout] 画面分析或地点匹配失败', caughtError);
      setError(caughtError instanceof AnalysisCompressionError
        ? '无法识别该图片，请重新上传'
        : '画面分析暂时失败，请重新上传');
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
            上传 1 张参考照片。AI 会提取画面语言，并在杭州地点库中寻找最接近的现场。
          </p>
        </header>

        <div className="mt-6">
          <ImageUploader
            files={files}
            previews={previews}
            maxFiles={1}
            disabled={isAnalyzing}
            onFilesChange={(nextFiles, nextPreviews) => {
              setFiles(nextFiles);
              setPreviews(nextPreviews);
              sessionStorage.removeItem('framescour_recommendations');
              localStorage.removeItem('framescour_recommendations');
              setError(null);
            }}
            onValidationError={setError}
          />
        </div>

        {files.length > 0 && (
          <p className="mt-3 text-[12px] leading-[18px] text-[#6E6E77]">
            将使用千问视觉识别这张照片，并根据真实画面标签匹配地点。
          </p>
        )}

        {error && <p className="mt-3 text-[13px] leading-5 text-[#D74A4A]" role="alert">{error}</p>}

        <div className="mt-auto pt-6">
          <button
            type="button"
            onClick={handleStart}
            disabled={files.length !== 1 || isAnalyzing}
            className="fs-primary"
          >
            {isAnalyzing ? '正在分析画面…' : '开始 AI 场景分析'}
            {!isAnalyzing && <span aria-hidden="true">→</span>}
          </button>
          <div className="mt-4 flex items-start justify-between gap-4 border-t border-[#E5E5EA] pt-4">
            <p className="fs-meta text-[#AEAEB5]">JPG · PNG · WEBP</p>
            <p className="max-w-[205px] text-right text-[11px] leading-[16px] text-[#AEAEB5]">
              图片仅用于本次分析；服务异常时不会伪造分析结果。
            </p>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
