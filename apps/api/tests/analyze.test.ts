import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import type { Server } from 'node:http';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { createApp } from '../src/app';
import type { AnalyzeImages } from '../src/routes/analyze';
import {
  AnalysisConfigurationError,
  AnalysisProviderError,
  analyzeImagesWithAI,
  categoryInstruction,
} from '../src/services/openaiVision';

const calls: { imageCount: number; sceneCategory: string; bufferSizes: number[] }[] = [];
const analyzeImages: AnalyzeImages = async (images, sceneCategory) => {
  calls.push({
    imageCount: images.length,
    sceneCategory,
    bufferSizes: images.map((image) => image.buffer.length),
  });
  return {
    sceneTypes: ['由测试视觉提供方识别'],
    backgroundElements: ['真实图片 Buffer'],
    spatialStructure: ['测试结构'],
    poiKeywords: ['杭州'],
    shootingMood: ['测试'],
    recommendationHint: '类别只被转发为辅助提示，不直接覆盖视觉结果',
  };
};

let server: Server;
let baseUrl: string;
let fixture: Buffer;

before(async () => {
  fixture = await readFile(path.resolve(__dirname, '../../web/tests/fixtures/lake.jpg'));
  server = createApp({ analyzeImages: analyzeImages }).listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => server.once('listening', resolve));
  const address = server.address();
  assert(address && typeof address === 'object');
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

async function analyzeRequest(imageCount: number, sceneCategory?: string) {
  const form = new FormData();
  if (sceneCategory) form.append('sceneCategory', sceneCategory);
  for (let index = 0; index < imageCount; index += 1) {
    form.append('images', new Blob([fixture], { type: 'image/jpeg' }), `fixture-${index + 1}.jpg`);
  }
  return fetch(`${baseUrl}/api/analyze`, { method: 'POST', body: form });
}

test('health exposes the deployment contract', async () => {
  const response = await fetch(`${baseUrl}/health`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true, service: 'framescout-api' });
});

test('0 images returns 400 without calling the vision provider', async () => {
  const beforeCalls = calls.length;
  const response = await analyzeRequest(0);
  assert.equal(response.status, 400);
  assert.equal(calls.length, beforeCalls);
});

for (const imageCount of [1, 2, 9]) {
  test(`${imageCount} image(s) reach the vision provider and return 200`, async () => {
    const response = await analyzeRequest(imageCount);
    assert.equal(response.status, 200);
    const body = await response.json() as { success: boolean; analysis: { sceneTypes: string[] } };
    assert.equal(body.success, true);
    assert.deepEqual(body.analysis.sceneTypes, ['由测试视觉提供方识别']);
    const call = calls.at(-1);
    assert.equal(call?.imageCount, imageCount);
    assert.equal(call?.sceneCategory, 'auto');
    assert(call?.bufferSizes.every((size) => size === fixture.length));
  });
}

test('10 images are rejected with 400 before vision analysis', async () => {
  const beforeCalls = calls.length;
  const response = await analyzeRequest(10);
  assert.equal(response.status, 400);
  assert.equal(calls.length, beforeCalls);
  assert.match(JSON.stringify(await response.json()), /最多上传 9 张图片/);
});

test('a specific scene category is forwarded but does not replace the provider result', async () => {
  const response = await analyzeRequest(1, 'lake');
  assert.equal(response.status, 200);
  const body = await response.json() as { analysis: { sceneTypes: string[] } };
  assert.deepEqual(body.analysis.sceneTypes, ['由测试视觉提供方识别']);
  assert.equal(calls.at(-1)?.sceneCategory, 'lake');
  assert.match(categoryInstruction('lake'), /不是答案/);
  assert.match(categoryInstruction('lake'), /图片证据为准/);
});

test('production vision analysis never falls back when OPENAI_API_KEY is missing', async () => {
  const originalKey = process.env.OPENAI_API_KEY;
  delete process.env.OPENAI_API_KEY;
  try {
    await assert.rejects(
      analyzeImagesWithAI([{ buffer: fixture, mimeType: 'image/jpeg' }], 'auto'),
      AnalysisConfigurationError,
    );
  } finally {
    if (originalKey === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = originalKey;
  }
});

test('demo mode returns complete UI data without an API key', async () => {
  const originalKey = process.env.OPENAI_API_KEY;
  const originalDemoMode = process.env.ANALYSIS_DEMO_MODE;
  delete process.env.OPENAI_API_KEY;
  process.env.ANALYSIS_DEMO_MODE = 'true';

  try {
    const result = await analyzeImagesWithAI(
      [{ buffer: fixture, mimeType: 'image/jpeg' }],
      'lake',
    );
    assert(result.sceneTypes.includes('水景'));
    assert(result.backgroundElements.includes('湖面'));
    assert.match(result.recommendationHint, /UI 演示模式/);
  } finally {
    if (originalKey === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = originalKey;
    if (originalDemoMode === undefined) delete process.env.ANALYSIS_DEMO_MODE;
    else process.env.ANALYSIS_DEMO_MODE = originalDemoMode;
  }
});

test('configuration failures expose a stable error code to the frontend', async () => {
  const configurationErrorApp = createApp({
    analyzeImages: async () => {
      throw new AnalysisConfigurationError();
    },
  });
  const configurationErrorServer = configurationErrorApp.listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => configurationErrorServer.once('listening', resolve));
  const address = configurationErrorServer.address();
  assert(address && typeof address === 'object');

  try {
    const form = new FormData();
    form.append('images', new Blob([fixture], { type: 'image/jpeg' }), 'fixture.jpg');
    const response = await fetch(`http://127.0.0.1:${address.port}/api/analyze`, {
      method: 'POST',
      body: form,
    });
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), {
      success: false,
      code: 'ANALYSIS_NOT_CONFIGURED',
      error: '分析服务尚未配置',
    });
  } finally {
    await new Promise<void>((resolve, reject) => {
      configurationErrorServer.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

test('provider failures expose a retryable error code to the frontend', async () => {
  const providerErrorApp = createApp({
    analyzeImages: async () => {
      throw new AnalysisProviderError('provider unavailable');
    },
  });
  const providerErrorServer = providerErrorApp.listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => providerErrorServer.once('listening', resolve));
  const address = providerErrorServer.address();
  assert(address && typeof address === 'object');

  try {
    const form = new FormData();
    form.append('images', new Blob([fixture], { type: 'image/jpeg' }), 'fixture.jpg');
    const response = await fetch(`http://127.0.0.1:${address.port}/api/analyze`, {
      method: 'POST',
      body: form,
    });
    assert.equal(response.status, 502);
    assert.deepEqual(await response.json(), {
      success: false,
      code: 'ANALYSIS_PROVIDER_UNAVAILABLE',
      error: '视觉分析服务暂时不可用，请重试',
    });
  } finally {
    await new Promise<void>((resolve, reject) => {
      providerErrorServer.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

test('quota failures expose a billing-specific error code to the frontend', async () => {
  const quotaErrorApp = createApp({
    analyzeImages: async () => {
      throw new AnalysisProviderError('quota exceeded', undefined, 429, 'insufficient_quota');
    },
  });
  const quotaErrorServer = quotaErrorApp.listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => quotaErrorServer.once('listening', resolve));
  const address = quotaErrorServer.address();
  assert(address && typeof address === 'object');

  try {
    const form = new FormData();
    form.append('images', new Blob([fixture], { type: 'image/jpeg' }), 'fixture.jpg');
    const response = await fetch(`http://127.0.0.1:${address.port}/api/analyze`, {
      method: 'POST',
      body: form,
    });
    assert.equal(response.status, 429);
    assert.deepEqual(await response.json(), {
      success: false,
      code: 'ANALYSIS_QUOTA_EXCEEDED',
      error: 'OpenAI API 账户额度不足，请检查 API 账单与余额',
    });
  } finally {
    await new Promise<void>((resolve, reject) => {
      quotaErrorServer.close((error) => (error ? reject(error) : resolve()));
    });
  }
});
