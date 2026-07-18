import { expect, test } from '@playwright/test';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const fixtureDirectory = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures');
const testImages = ['lake.jpg', 'forest.jpg', 'mountain.jpg'].map((name) =>
  path.join(fixtureDirectory, name),
);
const singleImage = testImages[0];
const repeatedImages = (count: number) => Array.from({ length: count }, (_, index) => ({
  name: `framescout-${index + 1}.jpg`,
  mimeType: 'image/jpeg',
  buffer: undefined,
}));

test('上传照片后完成分析、地图、详情和路线主流程', async ({ page }) => {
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
    await expect(fileInput).toHaveAttribute('multiple', '');
    await expect(page.getByRole('button', { name: '开始 AI 场景分析' })).toBeDisabled();
  });

  await test.step('上传 1 张图片并使用默认自动判断', async () => {
    await page.locator('input[type="file"]').setInputFiles(singleImage);
    await expect(page.getByText('1 / 9', { exact: true })).toBeVisible();
    await expect(page.getByText('单张快速分析。增加参考图可提高风格判断稳定性。')).toBeVisible();

    const analyzeButton = page.getByRole('button', { name: '开始 AI 场景分析' });
    const autoCategory = page.getByRole('radio', { name: '让 AI 自动判断' });
    await expect(autoCategory).toBeChecked();
    await expect(analyzeButton).toBeEnabled();

    const analyzeResponsePromise = page.waitForResponse((response) =>
      response.url().includes('/api/analyze') && response.request().method() === 'POST',
    );
    await analyzeButton.click();
    const analyzeResponse = await analyzeResponsePromise;
    expect(analyzeResponse.ok()).toBe(true);
    expect(analyzeResponse.status()).toBe(200);
    const analyzePayload = await analyzeResponse.json();
    expect(analyzePayload).toMatchObject({
      success: true,
      analysis: {
        sceneTypes: ['湖景', '滨水', '人像'],
        backgroundElements: expect.arrayContaining(['水面']),
      },
    });
  });

  await test.step('进入分析页并显示完成内容', async () => {
    await expect(page).toHaveURL(/\/analysis$/, { timeout: 25_000 });
    await expect(page).toHaveTitle('FrameScout · AI 摄影踩点地图');
    await expect(page.getByText('AI SCENE ANALYSIS', { exact: true })).toBeVisible();
    await expect(
      page.getByRole('heading', { name: '你的画面偏好，已经被拆成可搜索的地点线索。' }),
    ).toBeVisible();
    await expect(page.getByText('Analysis complete', { exact: true })).toBeVisible();
    await expect(page.getByText('湖景', { exact: true })).toBeVisible();
    await expect(page.getByText('滨水', { exact: true })).toBeVisible();
    await expect(page.getByText('水面', { exact: true })).toBeVisible();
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
    await expect(page.getByText(/场景类型匹配：.*湖景.*滨水.*人像/)).toBeVisible();
  });

  await test.step('查看地点详情', async () => {
    await page.getByRole('button', { name: /查看详情/ }).click();
    await expect(page).toHaveURL(/\/detail\/spot-005$/);
    await expect(page.getByText('SPOT DETAIL', { exact: true })).toBeVisible();
    await expect(
      page.getByRole('heading', { level: 1, name: selectedSpotName }),
    ).toBeVisible();
    await expect(page.getByText('为什么推荐', { exact: true })).toBeVisible();
    await expect(page.getByText(/场景类型匹配：.*湖景.*滨水.*人像/)).toBeVisible();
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

test('上传数量边界：0、9 和第 10 张', async ({ page }) => {
  const pageErrors: Error[] = [];
  page.on('pageerror', (error) => pageErrors.push(error));

  await page.goto('/');
  const analyzeButton = page.getByRole('button', { name: '开始 AI 场景分析' });
  await expect(analyzeButton).toBeDisabled();

  const fixtureBuffer = await import('node:fs/promises').then(({ readFile }) => readFile(singleImage));
  const tenFiles = repeatedImages(10).map((file) => ({ ...file, buffer: fixtureBuffer }));
  await page.locator('input[type="file"]').setInputFiles(tenFiles);
  await expect(page.getByText('9 / 9', { exact: true })).toBeVisible();
  await expect(page.getByRole('alert')).toHaveText('最多上传 9 张照片');
  await expect(analyzeButton).toBeEnabled();

  for (let remaining = 9; remaining > 0; remaining -= 1) {
    await page.getByRole('button', { name: '移除第 1 张照片' }).click();
  }
  await expect(page.getByText('0 / 9', { exact: true })).toBeVisible();
  await expect(analyzeButton).toBeDisabled();
  expect(pageErrors).toEqual([]);
});

for (const imageCount of [2, 9]) {
  test(`上传 ${imageCount} 张照片可以完成分析`, async ({ page }) => {
    const pageErrors: Error[] = [];
    page.on('pageerror', (error) => pageErrors.push(error));
    const fixtureBuffer = await import('node:fs/promises').then(({ readFile }) => readFile(singleImage));
    const files = repeatedImages(imageCount).map((file) => ({ ...file, buffer: fixtureBuffer }));

    await page.goto('/');
    await page.locator('input[type="file"]').setInputFiles(files);
    await expect(page.getByText(`${imageCount} / 9`, { exact: true })).toBeVisible();
    await expect(page.getByText(
      imageCount === 2
        ? '将综合两张照片寻找共同场景特征。'
        : '将综合多张照片提取共同画面语言。',
    )).toBeVisible();

    if (imageCount === 2) {
      await page.getByRole('radio', { name: '湖景 / 滨水人像' }).check();
    }
    const responsePromise = page.waitForResponse((response) =>
      response.url().includes('/api/analyze') && response.request().method() === 'POST',
    );
    await page.getByRole('button', { name: '开始 AI 场景分析' }).click();
    const response = await responsePromise;
    expect(response.status()).toBe(200);
    await expect(page).toHaveURL(/\/analysis$/);
    await expect(page.getByText('Analysis complete', { exact: true })).toBeVisible();
    expect(pageErrors).toEqual([]);
  });
}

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
