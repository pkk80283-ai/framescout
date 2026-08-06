import express, { NextFunction, Request, Response } from 'express';
import analyzeRouter, { createAnalyzeRouter, type AnalyzeImages } from './routes/analyze';
import poiRouter from './routes/poi';
import recommendRouter from './routes/recommend';
import routeRouter from './routes/route';

export function createApp(options: { analyzeImages?: AnalyzeImages } = {}) {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json({ limit: '2mb' }));

  app.get('/health', (_req, res) => {
    res.json({ ok: true, service: 'framescout-api' });
  });
  app.use('/api/analyze', options.analyzeImages ? createAnalyzeRouter(options.analyzeImages) : analyzeRouter);
  app.use('/api/recommend', recommendRouter);
  app.use('/api/poi', poiRouter);
  app.use('/api/route', routeRouter);

  app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
    if ('type' in error && error.type === 'entity.too.large') {
      res.status(413).json({ success: false, error: '请求体过大' });
      return;
    }
    console.error('[api] Unhandled error:', error);
    res.status(500).json({ success: false, error: '服务暂时不可用' });
  });

  return app;
}

export default createApp();
