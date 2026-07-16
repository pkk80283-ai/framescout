import { Router, Request, Response } from 'express';

const router = Router();

/**
 * GET /api/poi/search
 * Search for POI near a location matching given keywords.
 * Currently returns empty — frontend uses local hangzhouSpots data.
 */
router.get('/search', async (_req: Request, res: Response) => {
  // In production, this would call amapWebService.searchPOI()
  // and cross-reference with AI analysis keywords.
  // For MVP, we let the frontend handle recommendation locally.
  res.json({
    success: true,
    spots: [], // Empty = frontend falls back to local data
    message: 'POI search endpoint ready. Configure AMAP_WEB_KEY for real data.',
  });
});

export default router;
