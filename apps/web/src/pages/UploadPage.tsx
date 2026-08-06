import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppShell from '../components/layout/AppShell';
import ImageUploader from '../components/upload/ImageUploader';
import {
  AnalysisCompressionError,
  analyzeImage,
} from '../services/analyzeService';
import { getRecommendations } from '../services/recommendService';

const EXAMPLE_IMAGE_URL = '/examples/westlake-demo.png';

function clearStoredRecommendations(): void {
  sessionStorage.removeItem('framescour_recommendations');
  localStorage.removeItem('framescour_recommendations');
}

export default function UploadPage() {
  const navigate = useNavigate();
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isLoadingExample, setIsLoadingExample] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function analyzeAndNavigate(file: File, nextPreviews: string[]): Promise<void> {
    try {
      const analysis = await analyzeImage(file);
      const recommendations = await getRecommendations(analysis);
      const analysisJson = JSON.stringify(analysis);
      const previewJson = JSON.stringify(nextPreviews);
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
    }
  }

  async function handleStart(): Promise<void> {
    if (files.length !== 1 || isAnalyzing) {
      if (files.length !== 1) setError('请上传 1 张照片');
      return;
    }

    setError(null);
    setIsAnalyzing(true);
    try {
      await analyzeAndNavigate(files[0], previews);
    } finally {
      setIsAnalyzing(false);
    }
  }

  async function handleExample(): Promise<void> {
    if (isAnalyzing) return;

    setError(null);
    setIsAnalyzing(true);
    setIsLoadingExample(true);
    try {
      const response = await fetch(EXAMPLE_IMAGE_URL);
      if (!response.ok) throw new Error(`Example image failed with ${response.status}`);
      const blob = await response.blob();
      const exampleFile = new File([blob], 'westlake-demo.png', { type: 'image/png' });

      previews.forEach((preview) => {
        if (preview.startsWith('blob:')) URL.revokeObjectURL(preview);
      });
      const nextPreviews = [EXAMPLE_IMAGE_URL];
      setFiles([exampleFile]);
      setPreviews(nextPreviews);
      clearStoredRecommendations();
      setIsLoadingExample(false);
      await analyzeAndNavigate(exampleFile, nextPreviews);
    } catch (caughtError) {
      console.error('[FrameScout] 示例图片加载失败', caughtError);
      setError('示例图片暂时无法加载，请稍后重试');
    } finally {
      setIsLoadingExample(false);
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
              clearStoredRecommendations();
              setError(null);
            }}
            onValidationError={setError}
          />
        </div>

        <section className="mt-4 rounded-2xl border border-[#E5E5EA] bg-white p-3">
          <p className="px-1 text-[12px] leading-[18px] text-[#6E6E77]">没有合适图片？试试示例</p>
          <button
            type="button"
            aria-label="示例：湖边人像"
            disabled={isAnalyzing}
            onClick={() => void handleExample()}
            className="mt-2 flex w-full items-center gap-3 rounded-xl bg-[#F5F5F7] p-2 text-left transition-colors hover:bg-[#ECECF0] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <img
              src={EXAMPLE_IMAGE_URL}
              alt="西湖湖边人像示例"
              className="h-14 w-14 shrink-0 rounded-lg object-cover"
            />
            <span className="min-w-0 flex-1">
              <span className="block text-[14px] font-medium text-[#1A1A1E]">
                {isLoadingExample ? '正在载入示例…' : '示例：湖边人像'}
              </span>
              <span className="mt-0.5 block text-[11px] leading-4 text-[#6E6E77]">点击后自动分析并推荐地点</span>
            </span>
            <span aria-hidden="true" className="pr-1 text-[#6E6E77]">→</span>
          </button>
        </section>

        {files.length > 0 && (
          <p className="mt-3 text-[12px] leading-[18px] text-[#6E6E77]">
            将优先使用千问视觉识别；服务不可用时会自动完成基础分析。
          </p>
        )}

        {error && <p className="mt-3 text-[13px] leading-5 text-[#D74A4A]" role="alert">{error}</p>}

        <div className="mt-auto pt-6">
          <button
            type="button"
            onClick={() => void handleStart()}
            disabled={files.length !== 1 || isAnalyzing}
            className="fs-primary"
          >
            {isAnalyzing ? '正在分析画面…' : '开始 AI 场景分析'}
            {!isAnalyzing && <span aria-hidden="true">→</span>}
          </button>
          <div className="mt-4 flex items-start justify-between gap-4 border-t border-[#E5E5EA] pt-4">
            <p className="fs-meta text-[#AEAEB5]">JPG · PNG · WEBP</p>
            <p className="max-w-[205px] text-right text-[11px] leading-[16px] text-[#AEAEB5]">
              图片仅用于本次分析；服务异常时将启用基础分析模式。
            </p>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
