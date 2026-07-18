import { useRef, useState } from 'react';

interface Props {
  files: File[];
  previews: string[];
  onFilesChange: (files: File[], previews: string[]) => void;
  maxFiles?: number;
  minFiles?: number;
  onValidationError?: (message: string | null) => void;
}

export default function ImageUploader({
  files,
  previews,
  onFilesChange,
  maxFiles = 9,
  minFiles = 1,
  onValidationError,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  function addFiles(fileList: FileList | null) {
    if (!fileList) return;
    const selected = Array.from(fileList);
    const supported = selected.filter((file) =>
      ['image/jpeg', 'image/png', 'image/webp'].includes(file.type),
    );
    const remainingSlots = Math.max(0, maxFiles - files.length);
    const accepted = supported.slice(0, remainingSlots);
    const nextPreviews = accepted.map((file) => URL.createObjectURL(file));
    onFilesChange([...files, ...accepted], [...previews, ...nextPreviews]);

    if (supported.length > remainingSlots) {
      onValidationError?.(`最多上传 ${maxFiles} 张照片`);
    } else if (supported.length !== selected.length) {
      onValidationError?.('仅支持 JPG、PNG、WEBP 图片');
    } else {
      onValidationError?.(null);
    }
    if (inputRef.current) inputRef.current.value = '';
  }

  function removeFile(index: number) {
    URL.revokeObjectURL(previews[index]);
    onValidationError?.(null);
    onFilesChange(
      files.filter((_, fileIndex) => fileIndex !== index),
      previews.filter((_, fileIndex) => fileIndex !== index),
    );
  }

  const remaining = maxFiles - files.length;

  return (
    <div>
      {remaining > 0 && (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(event) => {
            event.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragOver(false);
            addFiles(event.dataTransfer.files);
          }}
          className={`flex min-h-[188px] w-full flex-col items-center justify-center rounded-2xl border border-dashed px-6 text-center transition-colors ${
            dragOver ? 'border-[#2997FF] bg-[#EFF7FF]' : 'border-[#D1D1D6] bg-[#F5F5F7]'
          }`}
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#D1D1D6] bg-white text-[#1A1A1E]">
            <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M12 16V5m0 0L8 9m4-4 4 4" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3" strokeLinecap="round" />
            </svg>
          </span>
          <span className="mt-4 text-[15px] font-medium leading-5">选择照片或拖放到这里</span>
          <span className="mt-1 text-[12px] leading-[18px] text-[#6E6E77]">
            至少 {minFiles} 张，最多 {maxFiles} 张
          </span>
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="hidden"
        onChange={(event) => addFiles(event.target.files)}
      />

      {previews.length > 0 && (
        <div className="mt-4 grid grid-cols-3 gap-2">
          {previews.map((src, index) => (
            <div key={`${src}-${index}`} className="relative aspect-square overflow-hidden rounded-xl bg-[#F5F5F7]">
              <img src={src} alt={`参考照片 ${index + 1}`} className="h-full w-full object-cover" />
              <span className="absolute bottom-1.5 left-1.5 rounded bg-black/55 px-1.5 py-0.5 text-[10px] text-white">
                {String(index + 1).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={() => removeFile(index)}
                aria-label={`移除第 ${index + 1} 张照片`}
                className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white"
              >
                <span aria-hidden="true">×</span>
              </button>
            </div>
          ))}
          {remaining > 0 && (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="flex aspect-square items-center justify-center rounded-xl border border-dashed border-[#D1D1D6] bg-[#F5F5F7] text-[24px] font-light text-[#6E6E77]"
              aria-label="继续添加照片"
            >
              +
            </button>
          )}
        </div>
      )}

      <div className="mt-3 flex items-center justify-between">
        <p className="fs-meta text-[#6E6E77]">Selected</p>
        <p className={`fs-meta ${files.length >= minFiles ? 'text-[#2997FF]' : 'text-[#AEAEB5]'}`}>
          {files.length} / {maxFiles}
        </p>
      </div>
    </div>
  );
}
