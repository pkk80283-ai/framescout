import { Request, Response, Router } from 'express';

const router = Router();

/**
 * POST /api/recommend
 * The current product keeps its curated Hangzhou dataset and scoring engine in
 * the web app. This endpoint advertises that contract without replacing it.
 */
router.post('/', (req: Request, res: Response) => {
  const { analysis } = req.body as { analysis?: unknown };
  if (typeof analysis !== 'object' || analysis === null) {
    res.status(400).json({ success: false, error: '请提供有效的分析结果' });
    return;
  }

  res.json({
    success: true,
    spots: [],
    message: '推荐继续由前端杭州地点库按同一 SceneAnalysis 评分。',
  });
});

export default router;
