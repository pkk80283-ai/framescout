import cors from 'cors';
import express, { NextFunction, Request, Response } from 'express';
import analyzeRouter, { createAnalyzeRouter, type AnalyzeImages } from './routes/analyze';
import poiRouter from './routes/poi';
import recommendRouter from './routes/recommend';
import routeRouter from './routes/route';

function configuredOrigins(): Set<string> {
  const origins = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/$/, ''))
    .filter(Boolean);

  if (process.env.NODE_ENV !== 'production') {
    origins.push('http://localhost:5173', 'http://127.0.0.1:5173');
  }
  return new Set(origins);
}

export function createApp(options: { analyzeImages?: AnalyzeImages } = {}) {
  const app = express();
  const allowedOrigins = configuredOrigins();

  app.disable('x-powered-by');
  app.use(cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin.replace(/\/$/, ''))) {
        callback(null, true);
        return;
      }
      callback(new Error(`Origin is not allowed: ${origin}`));
    },
  }));
  app.use(express.json({ limit: '2mb' }));

  app.get('/health', (_req, res) => {
    res.json({ ok: true, service: 'framescout-api' });
  });
  app.use('/api/analyze', options.analyzeImages ? createAnalyzeRouter(options.analyzeImages) : analyzeRouter);
  app.use('/api/recommend', recommendRouter);
  app.use('/api/poi', poiRouter);
  app.use('/api/route', routeRouter);

  app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
    if (error.message.startsWith('Origin is not allowed:')) {
      res.status(403).json({ success: false, error: 'Origin is not allowed' });
      return;
    }
    console.error('[api] Unhandled error:', error);
    res.status(500).json({ success: false, error: '服务暂时不可用' });
  });

  return app;
}

export default createApp();
