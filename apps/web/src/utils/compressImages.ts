const MAX_LONG_EDGE = 1600;
const OUTPUT_QUALITY = 0.85;
const SUPPORTED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

function outputTypeFor(file: File): 'image/jpeg' | 'image/webp' {
  return file.type === 'image/jpeg' ? 'image/jpeg' : 'image/webp';
}

function outputNameFor(file: File, type: 'image/jpeg' | 'image/webp'): string {
  const extension = type === 'image/jpeg' ? 'jpg' : 'webp';
  const baseName = file.name.replace(/\.[^.]+$/, '') || 'framescout-image';
  return `${baseName}.${extension}`;
}

async function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: 'image/jpeg' | 'image/webp',
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Canvas returned an empty image'))),
      type,
      OUTPUT_QUALITY,
    );
  });
}

export async function compressImageForAnalysis(file: File): Promise<File> {
  if (!SUPPORTED_TYPES.has(file.type)) {
    throw new Error(`Unsupported image type: ${file.type || 'unknown'}`);
  }

  const bitmap = await createImageBitmap(file);
  try {
    if (bitmap.width < 1 || bitmap.height < 1) {
      throw new Error('Image has invalid dimensions');
    }

    const scale = Math.min(1, MAX_LONG_EDGE / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas 2D context is unavailable');
    context.drawImage(bitmap, 0, 0, width, height);

    const outputType = outputTypeFor(file);
    const blob = await canvasToBlob(canvas, outputType);
    return new File([blob], outputNameFor(file, outputType), {
      type: outputType,
      lastModified: file.lastModified,
    });
  } finally {
    bitmap.close();
  }
}

export function compressImagesForAnalysis(files: File[]): Promise<File[]> {
  return Promise.all(files.map(compressImageForAnalysis));
}
