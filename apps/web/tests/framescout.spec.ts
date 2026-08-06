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
    await expect(page.getByRole('button', { name: /开始踩点路线/ })).toBeVisible();
    await expect(page.getByRole('navigation', { name: '主导航' })).toBeVisible();

    const routeImage = routeOverview.locator('img').first();
    await expect(routeImage).toBeVisible();
    await expect.poll(() => routeImage.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  });

  expect(pageErrors).toEqual([]);
});

test('点击西湖示例后在接口失败时启用基础分析并继续推荐', async ({ page, context }) => {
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

  await test.step('规划路线先打开站内拍摄出发卡', async () => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    let popupCount = 0;
    page.on('popup', () => { popupCount += 1; });

    const planButton = page.getByRole('button', { name: '规划路线' });
    await planButton.click();

    const departureCard = page.getByRole('dialog', { name: '拍摄出发卡' });
    await expect(departureCard).toBeVisible();
    await expect(page).toHaveURL(/\/map$/);
    expect(popupCount).toBe(0);
    await expect(departureCard.getByText('匹配摘要', { exact: true })).toBeVisible();
    await expect(departureCard.getByText('预计出行', { exact: true })).toBeVisible();
    await expect(departureCard.getByText('推荐入口', { exact: true })).toBeVisible();
    await expect(departureCard.getByText('建议机位', { exact: true })).toBeVisible();
    await expect(departureCard.getByText('最佳时间', { exact: true })).toBeVisible();
    await expect(departureCard.getByText('现场提示', { exact: true })).toBeVisible();

    const cardBox = await departureCard.boundingBox();
    expect(cardBox).not.toBeNull();
    expect(cardBox!.x).toBeGreaterThanOrEqual(0);
    expect(cardBox!.x + cardBox!.width).toBeLessThanOrEqual(390);

    await departureCard.getByRole('button', { name: '复制地址' }).click();
    await expect(departureCard.getByRole('status')).toHaveText('地址已复制');
    const copiedAddress = await page.evaluate(() => navigator.clipboard.readText());
    expect(copiedAddress).toContain('杭州市');

    await page.keyboard.press('Escape');
    await expect(departureCard).not.toBeVisible();
    await expect(planButton).toBeFocused();
    await expect(page.getByRole('heading', { name: '杭州摄影地点推荐' })).toBeVisible();
  });

  await test.step('确认后才打开高德导航', async () => {
    await page.evaluate(() => {
      const state = window as typeof window & {
        __framescoutOpenArgs?: [string | URL | undefined, string | undefined, string | undefined];
      };
      window.open = (url, target, features) => {
        state.__framescoutOpenArgs = [url, target, features];
        return null;
      };
    });
    await page.getByRole('button', { name: '规划路线' }).click();
    await page.getByRole('dialog', { name: '拍摄出发卡' })
      .getByRole('button', { name: /打开高德导航/ })
      .click();
    const openArgs = await page.evaluate(() => (
      window as typeof window & {
        __framescoutOpenArgs?: [string | URL | undefined, string | undefined, string | undefined];
      }
    ).__framescoutOpenArgs);
    expect(String(openArgs?.[0])).toContain('https://uri.amap.com/navigation');
    expect(openArgs?.[1]).toBe('_blank');
    expect(openArgs?.[2]).toBe('noopener,noreferrer');
    await expect(page.getByRole('dialog', { name: '拍摄出发卡' })).toBeVisible();
    await page.getByRole('button', { name: '关闭拍摄出发卡' }).click();
  });

  await test.step('地点详情与路线页也先打开出发卡', async () => {
    await page.getByRole('button', { name: '详情 →', exact: true }).click();
    await expect(page).toHaveURL(/\/detail\/spot-/);

    await page.getByRole('button', { name: '规划路线', exact: true }).click();
    await expect(page.getByRole('dialog', { name: '拍摄出发卡' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: '拍摄出发卡' })).not.toBeVisible();

    await page.getByRole('button', { name: /加入踩点路线/ }).click();
    await expect(page).toHaveURL(/\/route\?spotId=spot-/);
    await page.getByRole('button', { name: /开始踩点路线/ }).click();
    await expect(page.getByRole('dialog', { name: '拍摄出发卡' })).toBeVisible();
    await expect(page).toHaveURL(/\/route\?spotId=spot-/);
    await page.getByRole('button', { name: '关闭拍摄出发卡' }).click();
  });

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
