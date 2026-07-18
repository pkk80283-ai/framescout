import 'dotenv/config';
import app from './app';

const port = Number(process.env.PORT) || 3001;
const host = '0.0.0.0';

app.listen(port, host, () => {
  console.log(`FrameScout API listening on ${host}:${port}`);
  console.log(`OpenAI vision: ${process.env.OPENAI_API_KEY ? 'configured' : 'not configured'}`);
});
