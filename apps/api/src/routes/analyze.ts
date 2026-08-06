import { NextFunction, Request, Response, Router } from 'express';
import multer from 'multer';
import {
  AnalysisConfigurationError,
  AnalysisProviderError,
  analyzeImagesWithAI,
  type VisionImage,
} from '../services/openaiVision';
import type { SceneCategory } from '../types';

const SUPPORTED_MIME_TYPES = new Set<VisionImage['mimeType']>([
  'image/jpeg',
  'image/png',
  'image/webp',
]);
const SCENE_CATEGORIES = new Set<SceneCategory>([
  'auto',
  'lake',
  'forest',
  'city',
  'architecture',
  'indoor',
]);
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 9 },
  fileFilter: (_req, file, callback) => {
    if (!SUPPORTED_MIME_TYPES.has(file.mimetype as VisionImage['mimeType'])) {
      callback(new Error('仅支持 JPG、PNG、WEBP 图片'));
      return;
    }
    callback(null, true);
  },
});
const MAX_MULTIPART_REQUEST_BYTES = Math.floor(4.2 * 1024 * 1024);

export type AnalyzeImages = typeof analyzeImagesWithAI;

function isSceneCategory(value: unknown): value is SceneCategory {
  return typeof value === 'string' && SCENE_CATEGORIES.has(value as SceneCategory);
}

function hasExpectedSignature(file: Express.Multer.File): boolean {
  const { buffer, mimetype } = file;
  if (mimetype === 'image/jpeg') {
    return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimetype === 'image/png') {
    return buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  }
  if (mimetype === 'image/webp') {
    return buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP';
  }
  return false;
}

function uploadImages(req: Request, res: Response, next: NextFunction): void {
  upload.array('images', 9)(req, res, (error: unknown) => {
    if (!error) {
      next();
      return;
    }
    if (error instanceof multer.MulterError) {
      const message = error.code === 'LIMIT_FILE_COUNT'
        ? '最多上传 9 张图片'
        : error.code === 'LIMIT_FILE_SIZE'
          ? '单张图片不能超过 10MB'
          : '图片上传参数无效';
      res.status(400).json({ success: false, error: message });
      return;
    }
    res.status(400).json({
      success: false,
      error: error instanceof Error ? error.message : '图片上传参数无效',
    });
  });
}

function recordMultipartRequestSize(req: Request, res: Response, next: NextFunction): void {
  const contentLength = Number(req.headers['content-length']);
  if (Number.isFinite(contentLength)) {
    res.setHeader('X-Framescout-Request-Bytes', String(contentLength));
  }
  next();
}

export function createAnalyzeRouter(analyzeImages: AnalyzeImages = analyzeImagesWithAI): Router {
  const router = Router();

  router.post('/', recordMultipartRequestSize, uploadImages, async (req: Request, res: Response) => {
    const files = req.files as Express.Multer.File[] | undefined;
    if (!files || files.length < 1) {
      res.status(400).json({ success: false, error: '请上传至少 1 张图片' });
      return;
    }
    if (files.length > 9) {
      res.status(400).json({ success: false, error: '最多上传 9 张图片' });
      return;
    }
    if (files.some((file) => file.buffer.length === 0 || !hasExpectedSignature(file))) {
      res.status(400).json({ success: false, error: '图片内容无效或格式与声明不一致' });
      return;
    }
    if (files.reduce((total, file) => total + file.buffer.length, 0) > MAX_MULTIPART_REQUEST_BYTES) {
      res.status(413).json({ success: false, error: '上传请求总体积超过安全限制，请减少照片或更换图片' });
      return;
    }

    const sceneCategory = req.body.sceneCategory || 'auto';
    if (!isSceneCategory(sceneCategory)) {
      res.status(400).json({ success: false, error: 'sceneCategory 无效' });
      return;
    }

    try {
      const images = files.map((file): VisionImage => ({
        buffer: file.buffer,
        mimeType: file.mimetype as VisionImage['mimeType'],
      }));
      const analysis = await analyzeImages(images, sceneCategory);
      res.json({ success: true, analysis });
    } catch (error) {
      console.error('[analyze] Failed:', error instanceof Error ? error.name : 'UnknownError');
      if (error instanceof AnalysisConfigurationError) {
        res.status(503).json({
          success: false,
          code: 'ANALYSIS_NOT_CONFIGURED',
          error: '分析服务尚未配置',
        });
        return;
      }
      if (error instanceof AnalysisProviderError) {
        if (error.code === 'insufficient_quota') {
          res.status(429).json({
            success: false,
            code: 'ANALYSIS_QUOTA_EXCEEDED',
            error: 'OpenAI API 账户额度不足，请检查 API 账单与余额',
          });
          return;
        }
        res.status(502).json({
          success: false,
          code: 'ANALYSIS_PROVIDER_UNAVAILABLE',
          error: '视觉分析服务暂时不可用，请重试',
        });
        return;
      }
      res.status(500).json({ success: false, error: '分析失败，请重试' });
    }
  });

  return router;
}

export default createAnalyzeRouter();
