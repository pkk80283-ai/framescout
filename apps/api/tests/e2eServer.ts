import { createApp } from '../src/app';
import { e2eVisionProvider } from './testVisionProvider';

const port = Number(process.env.PORT) || 3001;
const app = createApp({ analyzeImages: e2eVisionProvider });

app.listen(port, '127.0.0.1', () => {
  console.log(`FrameScout E2E API listening on 127.0.0.1:${port}`);
});
