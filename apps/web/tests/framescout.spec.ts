import { expect, test } from '@playwright/test';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const fixtureDirectory = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures');
const singleImage = path.join(fixtureDirectory, 'lake.jpg');
const hasRealVisionKey = Boolean(process.env.DASHSCOPE_API_KEY);

test('上传照片后完成分析、地图、详情和路线主流程', async ({ page }) => {
  test.skip(!hasRealVisionKey, '需要 DASHSCOPE_API_KEY 才能运行真实千问视觉分析主流程');
  const pageErrors: Error[] = [];
  page.on('pageerror', (error) => pageErrors.push(error));

  await test.step('打开上传页并找到真实文件输入框', async () => {
    await page.goto('/');
    await expect(page).toHaveTitle('FrameScout · AI 摄影踩点地图');
    await expect(
      page.getByRole('heading', { name: '从你的照片，找到下一个拍摄地点。' }),
    ).toBeVisible();

    const fileInput = page.locator('input[type="file"]');
    await expect(fileInput).toHaveCount(1);
    await expect(fileInput).not.toHaveAttribute('multiple', '');
    await expect(page.getByRole('button', { name: '开始 AI 场景分析' })).toBeDisabled();
  });

  await test.step('上传 1 张图片并调用千问 Function', async () => {
    await page.locator('input[type="file"]').setInputFiles(singleImage);
    await expect(page.getByText('1 / 1', { exact: true })).toBeVisible();
    await expect(page.getByText('将优先使用千问视觉识别；服务不可用时会自动完成基础分析。')).toBeVisible();

    const analyzeButton = page.getByRole('button', { name: '开始 AI 场景分析' });
    await expect(analyzeButton).toBeEnabled();

    const analyzeResponsePromise = page.waitForResponse((response) =>
      response.url().includes('/.netlify/functions/analyze-image') && response.request().method() === 'POST',
    );
    await analyzeButton.click();
    await expect(page.getByRole('button', { name: '正在分析画面…' })).toBeDisabled();
    const analyzeResponse = await analyzeResponsePromise;
    expect(analyzeResponse.ok()).toBe(true);
    expect(analyzeResponse.status()).toBe(200);
    const analyzePayload = await analyzeResponse.json() as {
      success: boolean;
      model: string;
      analysis: { sceneTypes: string[]; backgroundElements: string[] };
    };
    expect(analyzePayload.success).toBe(true);
    expect(analyzePayload.model).toBe('qwen3-vl-flash');
    expect(analyzePayload.analysis.sceneTypes.length).toBeGreaterThan(0);
    expect(analyzePayload.analysis.backgroundElements.length).toBeGreaterThan(0);
  });

  await test.step('进入分析页并显示完成内容', async () => {
    await expect(page).toHaveURL(/\/analysis$/, { timeout: 25_000 });
    await expect(page).toHaveTitle('FrameScout · AI 摄影踩点地图');
    await expect(page.getByText('AI SCENE ANALYSIS', { exact: true })).toBeVisible();
    await expect(
      page.getByRole('heading', { name: '你的画面偏好，已经被拆成可搜索的地点线索。' }),
    ).toBeVisible();
    await expect(page.getByText('Analysis complete', { exact: true })).toBeVisible();
    await expect(page.getByText('茶园梯田', { exact: true })).toHaveCount(0);
    await expect(page.getByText('村舍', { exact: true })).toHaveCount(0);
  });

  await test.step('查看推荐地点并进入地图页', async () => {
    await page.getByRole('button', { name: '查看 Globe 推荐' }).click();
    await expect(page).toHaveURL(/\/map$/);
    await expect(
      page.getByRole('heading', { name: '杭州摄影地点推荐' }),
    ).toBeVisible();
  });

  const selectedSpotName = '苏堤';
  await test.step('选择苏堤', async () => {
    const spotMarker = page.getByRole('button', { name: `选择 ${selectedSpotName}`, exact: true });
    await expect(spotMarker).toBeVisible();

    // Globe markers use a continuous transition, so dispatch the real click
    // without waiting for Playwright's layout-stability heuristic.
    await spotMarker.click({ force: true });
    await expect(
      page.getByRole('heading', { level: 2, name: selectedSpotName }),
    ).toBeVisible();
  });

  await test.step('查看地点详情', async () => {
    await page.getByRole('button', { name: /查看详情/ }).click();
    await expect(page).toHaveURL(/\/detail\/spot-005$/);
    await expect(page.getByText('SPOT DETAIL', { exact: true })).toBeVisible();
    await expect(
      page.getByRole('heading', { level: 1, name: selectedSpotName }),
    ).toBeVisible();
    await expect(page.getByText('为什么推荐', { exact: true })).toBeVisible();
  });

  await test.step('加入踩点路线并进入路线页', async () => {
    const routeResponsePromise = page.waitForResponse((response) =>
      response.url().includes('/api/route/multi') && response.request().method() === 'POST',
    );

    await page.getByRole('button', { name: /加入踩点路线/ }).click();
    const routeResponse = await routeResponsePromise;
    expect(routeResponse.ok()).toBe(true);
    const routePayload = await routeResponse.json();
    expect(routePayload).toMatchObject({
      success: true,
      route: { orderedSpots: expect.any(Array) },
    });

    await expect(page).toHaveURL(/\/route\?spotId=spot-005$/);
    await expect(page.getByText('SCOUTING ROUTE', { exact: true })).toBeVisible();
    await expect(
      page.getByRole('heading', { name: '把推荐地点，排成一次可执行的踩点行程。' }),
    ).toBeVisible();
    await expect(page.getByText(`“${selectedSpotName}”已加入当前路线。`, { exact: false })).toBeVisible();

    const routeOverview = page.locator('section').filter({
      has: page.getByText('Route overview', { exact: true }),
    });
    await expect(routeOverview.getByText('Route overview', { exact: true })).toBeVisible();
    await expect(routeOverview.getByText('Stop 01', { exact: true })).toBeVisible();
    await expect(routeOverview.getByRole('heading', { name: selectedSpotName })).toBeVisible();
    await expect(page.getByRole('link', { name: /开始踩点路线/ })).toBeVisible();
    await expect(page.getByRole('navigation', { name: '主导航' })).toBeVisible();

    const routeImage = routeOverview.locator('img').first();
    await expect(routeImage).toBeVisible();
    await expect.poll(() => routeImage.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  });

  expect(pageErrors).toEqual([]);
});

test('点击西湖示例后在接口失败时启用基础分析并继续推荐', async ({ page }) => {
  const pageErrors: Error[] = [];
  page.on('pageerror', (error) => pageErrors.push(error));

  let releaseAnalyzeResponse!: () => void;
  const analyzeResponseGate = new Promise<void>((resolve) => {
    releaseAnalyzeResponse = resolve;
  });

  await page.route('**/.netlify/functions/analyze-image', async (route) => {
    await analyzeResponseGate;
    await route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({ success: false }),
    });
  });

  await page.goto('/');
  const exampleButton = page.getByRole('button', { name: '示例：湖边人像' });
  await expect(exampleButton).toBeVisible();
  await exampleButton.click();

  await expect(page.getByAltText('参考照片 1')).toBeVisible();
  await expect(page.getByRole('button', { name: '正在分析画面…' })).toBeDisabled();
  releaseAnalyzeResponse();

  await expect(page).toHaveURL(/\/analysis$/, { timeout: 25_000 });
  await expect(page.getByText('已启用基础分析模式', { exact: true })).toBeVisible();
  await expect(page.getByText(
    '画面已完成基础分析，推荐结果来自亮度、色调与构图特征。',
    { exact: true },
  )).toBeVisible();
  await expect(page.getByText('Basic analysis', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: '查看 Globe 推荐' }).click();
  await expect(page).toHaveURL(/\/map$/);
  await expect(page.getByRole('heading', { name: '杭州摄影地点推荐' })).toBeVisible();
  await expect(page.getByRole('button', { name: /^选择 / }).first()).toBeVisible();
  expect(pageErrors).toEqual([]);
});

test('Netlify Dev 同源 API rewrite 和 Function 入口可用', async ({ request }) => {
  const health = await request.get('/health');
  expect(health.status()).toBe(200);
  expect(await health.json()).toEqual({ ok: true, service: 'framescout-api' });

  const emptyAnalyze = await request.post('/.netlify/functions/analyze-image', {
    data: {},
  });
  expect(emptyAnalyze.status()).toBe(400);

  const recommend = await request.post('/api/recommend', {
    data: {
      analysis: {
        sceneTypes: ['湖景'],
        backgroundElements: ['水面'],
        spatialStructure: ['开阔'],
        poiKeywords: ['西湖'],
        shootingMood: ['自然'],
        recommendationHint: '测试',
      },
    },
  });
  expect(recommend.status()).toBe(200);

  const route = await request.post('/api/route/multi', {
    data: {
      spots: [
        { id: 'spot-001', name: '白堤', lng: 120.15, lat: 30.25 },
        { id: 'spot-005', name: '苏堤', lng: 120.14, lat: 30.24 },
      ],
    },
  });
  expect(route.status()).toBe(200);
});

test('缺少分析状态时受保护路由回到上传页', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    sessionStorage.clear();
    localStorage.clear();
  });

  for (const protectedRoute of ['/analysis', '/map', '/route']) {
    await test.step(`${protectedRoute} 缺少前置状态时重定向到上传页`, async () => {
      await page.goto(protectedRoute);
      await expect(page).toHaveURL(/\/upload$/);
      await expect(
        page.getByRole('heading', { name: '从你的照片，找到下一个拍摄地点。' }),
      ).toBeVisible();
      await expect(page.getByRole('button', { name: '开始 AI 场景分析' })).toBeDisabled();
    });
  }
});
