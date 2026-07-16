import { Router, Request, Response } from 'express';
import multer from 'multer';
import { analyzeImagesWithAI } from '../services/openaiVision';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 9 }, // 10MB per file, max 9 files
});

/**
 * POST /api/analyze
 * Accept 3-9 images, returns structured scene analysis.
 */
router.post('/', upload.array('images', 9), async (req: Request, res: Response) => {
  try {
    const files = req.files as Express.Multer.File[] | undefined;

    if (!files || files.length < 3) {
      res.status(400).json({
        success: false,
        error: '请上传至少 3 张图片',
      });
      return;
    }

    console.log(`[analyze] Processing ${files.length} images...`);

    const buffers = files.map((f) => f.buffer);
    const analysis = await analyzeImagesWithAI(buffers);

    res.json({ success: true, analysis });
  } catch (error) {
    console.error('[analyze] Error:', error);
    res.status(500).json({
      success: false,
      error: '分析失败，请重试',
    });
  }
});

export default router;
