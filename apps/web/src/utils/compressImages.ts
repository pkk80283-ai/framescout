const MAX_LONG_EDGE = 1280;
const JPEG_QUALITY = 0.85;

export const SUPPORTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export type SupportedImageType = (typeof SUPPORTED_IMAGE_TYPES)[number];

const SUPPORTED_TYPE_SET = new Set<string>(SUPPORTED_IMAGE_TYPES);

export class ImageValidationError extends Error {
  constructor(message = 'Image file is invalid or unsupported') {
    super(message);
    this.name = 'ImageValidationError';
  }
}

function detectImageType(header: Uint8Array): SupportedImageType | null {
  if (header.length >= 3 && header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff) {
    return 'image/jpeg';
  }
  if (
    header.length >= 8 &&
    header[0] === 0x89 && header[1] === 0x50 && header[2] === 0x4e && header[3] === 0x47 &&
    header[4] === 0x0d && header[5] === 0x0a && header[6] === 0x1a && header[7] === 0x0a
  ) {
    return 'image/png';
  }
  if (
    header.length >= 12 &&
    String.fromCharCode(...header.slice(0, 4)) === 'RIFF' &&
    String.fromCharCode(...header.slice(8, 12)) === 'WEBP'
  ) {
    return 'image/webp';
  }
  return null;
}

export async function validateImageFile(file: File): Promise<void> {
  if (!SUPPORTED_TYPE_SET.has(file.type)) throw new ImageValidationError();

  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (detectImageType(header) !== file.type) throw new ImageValidationError();

  let bitmap: ImageBitmap | null = null;
  try {
    bitmap = await createImageBitmap(file);
    if (bitmap.width < 1 || bitmap.height < 1) throw new ImageValidationError();
  } catch (error) {
    if (error instanceof ImageValidationError) throw error;
    throw new ImageValidationError();
  } finally {
    bitmap?.close();
  }
}

/** Compresses a verified upload to the exact Data URL accepted by the Netlify Function. */
export async function compressImageToDataUrl(file: File): Promise<`data:image/jpeg;base64,${string}`> {
  await validateImageFile(file);

  let bitmap: ImageBitmap | null = null;
  try {
    bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_LONG_EDGE / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas 2D context is unavailable');
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, width, height);
    context.drawImage(bitmap, 0, 0, width, height);

    const dataUrl = canvas.toDataURL('image/jpeg', JPEG_QUALITY);
    if (!dataUrl.startsWith('data:image/jpeg;base64,')) {
      throw new Error('Canvas returned an invalid JPEG Data URL');
    }
    return dataUrl as `data:image/jpeg;base64,${string}`;
  } finally {
    bitmap?.close();
  }
}
