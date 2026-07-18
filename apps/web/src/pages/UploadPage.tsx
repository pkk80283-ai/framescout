import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppShell from '../components/layout/AppShell';
import ImageUploader from '../components/upload/ImageUploader';
import {
  AnalysisConfigurationError,
  AnalysisCompressionError,
  analyzeImages,
} from '../services/analyzeService';
import type { SceneCategory } from '../types';

const SCENE_OPTIONS: { value: SceneCategory; label: string }[] = [
  { value: 'auto', label: '让 AI 自动判断' },
  { value: 'lake', label: '湖景 / 滨水人像' },
  { value: 'forest', label: '山林 / 自然植被' },
  { value: 'city', label: '城市 / 街景夜景' },
  { value: 'architecture', label: '建筑 / 空间外观' },
  { value: 'indoor', label: '室内 / 棚拍空间' },
];

export default function UploadPage() {
  const navigate = useNavigate();
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [sceneCategory, setSceneCategory] = useState<SceneCategory>('auto');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleStart() {
    if (files.length < 1 || files.length > 9) {
      setError('请上传 1–9 张照片');
      return;
    }

    setError(null);
    setIsAnalyzing(true);
    try {
      const analysis = await analyzeImages(files, sceneCategory);
      const analysisJson = JSON.stringify(analysis);
      const previewJson = JSON.stringify(previews);
      sessionStorage.setItem('framescour_analysis', analysisJson);
      localStorage.setItem('framescour_analysis', analysisJson);
      sessionStorage.setItem('framescour_previews', previewJson);
      localStorage.setItem('framescour_previews', previewJson);
      navigate('/analysis');
    } catch (caughtError) {
      if (caughtError instanceof AnalysisConfigurationError) {
        setError('分析服务尚未配置');
      } else if (caughtError instanceof AnalysisCompressionError) {
        setError('照片压缩失败，请重试');
      } else {
        setError('分析暂时失败，请重试');
      }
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
            上传 1–9 张参考照片。AI 会提取画面语言，并在杭州地点库中寻找最接近的现场。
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
            onValidationError={setError}
          />
        </div>

        {files.length >= 1 && (
          <fieldset className="mt-6 border-t border-[#E5E5EA] pt-6">
            <legend className="text-[15px] font-medium">场景判断方式</legend>
            <p className="mt-1 text-[12px] leading-[18px] text-[#6E6E77]">
              默认由 AI 根据图片判断；具体类别只作为辅助意图，图片内容优先。
            </p>
            <div className="mt-4 grid grid-cols-1 gap-2" role="radiogroup" aria-label="场景类别">
              {SCENE_OPTIONS.map((option) => {
                const selected = sceneCategory === option.value;
                return (
                  <label
                    key={option.value}
                    className={`flex min-h-11 cursor-pointer items-center justify-between rounded-xl border px-4 text-[13px] transition-colors ${
                      selected
                        ? 'border-[#2997FF] bg-[#EFF7FF] text-[#1A1A1E]'
                        : 'border-[#D1D1D6] bg-white text-[#6E6E77]'
                    }`}
                  >
                    <span>{option.label}</span>
                    <input
                      type="radio"
                      name="scene-category"
                      value={option.value}
                      checked={selected}
                      onChange={() => {
                        setSceneCategory(option.value);
                        setError(null);
                      }}
                      className="h-4 w-4 accent-[#2997FF]"
                    />
                  </label>
                );
              })}
            </div>
          </fieldset>
        )}

        {files.length > 0 && (
          <p className="mt-3 text-[12px] leading-[18px] text-[#6E6E77]">
            {files.length === 1
              ? '单张快速分析。增加参考图可提高风格判断稳定性。'
              : files.length === 2
                ? '将综合两张照片寻找共同场景特征。'
                : '将综合多张照片提取共同画面语言。'}
          </p>
        )}

        {error && <p className="mt-3 text-[13px] leading-5 text-[#D74A4A]" role="alert">{error}</p>}

        <div className="mt-auto pt-6">
          <button
            type="button"
            onClick={handleStart}
            disabled={files.length < 1 || files.length > 9 || isAnalyzing}
            className="fs-primary"
          >
            {isAnalyzing ? '正在读取画面特征…' : '开始 AI 场景分析'}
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
