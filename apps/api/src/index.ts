import express from 'express';
import cors from 'cors';
import analyzeRouter from './routes/analyze';
import poiRouter from './routes/poi';
import routeRouter from './routes/route';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Routes
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'FrameScout API',
    version: '0.1.0',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/analyze', analyzeRouter);
app.use('/api/poi', poiRouter);
app.use('/api/route', routeRouter);

// Start
app.listen(PORT, () => {
  console.log(`\n📍 FrameScout API running at http://localhost:${PORT}`);
  console.log(`   Health check: http://localhost:${PORT}/health`);
  console.log(`   API base: http://localhost:${PORT}/api`);
  console.log(`   No API keys configured — AI & POI will use mock data\n`);
});

export default app;
