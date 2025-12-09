import { test, expect, chromium, BrowserContext } from '@playwright/test';

const TEST_SECRET = `f${Date.now().toString(16).padEnd(31, '0')}`;
const TEST_MISSION_TITLE = 'E2E Mission Alpha';
const DASHBOARD_URL = process.env.DASHBOARD_URL || 'http://localhost:3000/dashboard';

test.describe('E2E Sync Flow (Software Stack Validation)', () => {
  let contextA: BrowserContext;
  let contextB: BrowserContext;
  let browserClose: (() => Promise<void>) | null = null;

  test.beforeAll(async () => {
    const browser = await chromium.launch({ headless: true });
    browserClose = () => browser.close();
    contextA = await browser.newContext();
    contextB = await browser.newContext();
  });

  test.afterAll(async () => {
    await contextA?.close();
    await contextB?.close();
    if (browserClose) await browserClose();
  });

  test('establish mesh, sync data, and confirm convergence', async () => {
    const pageA = await contextA.newPage(); // writer
    const pageB = await contextB.newPage(); // reader

    await pageA.goto(DASHBOARD_URL);
    await pageB.goto(DASHBOARD_URL);

    // Client A joins via manual
    await pageA.getByRole('button', { name: /totem sync/i }).click();
    await pageA.getByRole('button', { name: /manual/i }).click();
    await pageA.getByPlaceholder(/32/i).fill(TEST_SECRET);
    await pageA.getByRole('button', { name: /join/i }).click();

    // Client B joins via same secret
    await pageB.getByRole('button', { name: /totem sync/i }).click();
    await pageB.getByRole('button', { name: /manual/i }).click();
    await pageB.getByPlaceholder(/32/i).fill(TEST_SECRET);
    await pageB.getByRole('button', { name: /join/i }).click();

    await pageA.waitForTimeout(3000);

    await expect(pageA.getByText(/PEERS:\s*2\/4/i)).toBeVisible();
    await expect(pageB.getByText(/PEERS:\s*2\/4/i)).toBeVisible();

    await pageA.evaluate((missionTitle) => {
      (window as any).yjsApi?.addMission(missionTitle);
    }, TEST_MISSION_TITLE);

    await pageB.waitForTimeout(500);
    await expect(pageB.getByText(TEST_MISSION_TITLE)).toBeVisible();

    // cleanup
    await pageA.evaluate(() => (window as any).totem?.disconnect());
    await pageB.evaluate(() => (window as any).totem?.disconnect());
  });

  test('merges divergent changes after disconnect/reconnect', async () => {
    const pageA = await contextA.newPage();
    const pageB = await contextB.newPage();

    await pageA.goto(DASHBOARD_URL);
    await pageB.goto(DASHBOARD_URL);

    // Join both clients
    await pageA.getByRole('button', { name: /totem sync/i }).click();
    await pageA.getByRole('button', { name: /manual/i }).click();
    await pageA.getByPlaceholder(/32/i).fill(TEST_SECRET);
    await pageA.getByRole('button', { name: /join/i }).click();

    await pageB.getByRole('button', { name: /totem sync/i }).click();
    await pageB.getByRole('button', { name: /manual/i }).click();
    await pageB.getByPlaceholder(/32/i).fill(TEST_SECRET);
    await pageB.getByRole('button', { name: /join/i }).click();

    await pageA.waitForTimeout(2000);

    // Diverge: disconnect B
    await pageB.evaluate(() => (window as any).totem?.disconnect());
    await pageA.waitForTimeout(500);

    // Write divergent missions
    await pageA.evaluate(() => (window as any).yjsApi?.addMission('Change Alpha (Offline A)'));
    await pageB.evaluate(() => (window as any).yjsApi?.addMission('Change Beta (Offline B)'));

    // Reconnect B
    await pageB.evaluate((secret) => (window as any).totem?.joinMesh(secret), TEST_SECRET);
    await pageB.waitForTimeout(3000);

    // Verify convergence on both clients
    await expect(pageA.getByText('Change Alpha (Offline A)')).toBeVisible();
    await expect(pageA.getByText('Change Beta (Offline B)')).toBeVisible();
    await expect(pageB.getByText('Change Alpha (Offline A)')).toBeVisible();
    await expect(pageB.getByText('Change Beta (Offline B)')).toBeVisible();

    // cleanup
    await pageA.evaluate(() => (window as any).totem?.disconnect());
    await pageB.evaluate(() => (window as any).totem?.disconnect());
  });

  test('joins via QR payload and establishes mesh', async () => {
    const pageA = await contextA.newPage();
    const pageB = await contextB.newPage();

    await pageA.goto(DASHBOARD_URL);
    await pageB.goto(DASHBOARD_URL);

    // Client A generates QR (auto-joins)
    await pageA.getByRole('button', { name: /totem sync/i }).click();
    await pageA.getByRole('button', { name: /qr/i }).click();
    await pageA.waitForTimeout(1500); // allow QR generation + auto-join

    const payloadJson = await pageA.getByTestId('qr-payload').getAttribute('data-payload');
    expect(payloadJson).toBeTruthy();
    const payload = JSON.parse(payloadJson || '{}');
    const secret = payload.secret as string;
    expect(secret).toBeTruthy();

    // Client B joins using extracted secret via manual entry
    await pageB.getByRole('button', { name: /totem sync/i }).click();
    await pageB.getByRole('button', { name: /manual/i }).click();
    await pageB.getByPlaceholder(/32/i).fill(secret);
    await pageB.getByRole('button', { name: /join/i }).click();

    await pageA.waitForTimeout(3000);
    await expect(pageA.getByText(/PEERS:\s*2\/4/i)).toBeVisible();
    await expect(pageB.getByText(/PEERS:\s*2\/4/i)).toBeVisible();

    await pageA.evaluate((missionTitle) => {
      (window as any).yjsApi?.addMission(missionTitle);
    }, `${TEST_MISSION_TITLE}-QR`);

    await pageB.waitForTimeout(500);
    await expect(pageB.getByText(`${TEST_MISSION_TITLE}-QR`)).toBeVisible();

    // cleanup
    await pageA.evaluate(() => (window as any).totem?.disconnect());
    await pageB.evaluate(() => (window as any).totem?.disconnect());
  });

  test('rejects 5th peer when K4 topology is full', async () => {
    const contexts = await Promise.all(Array(4).fill(0).map(() => chromium.launch({ headless: true }).then(b => b.newContext().then(ctx => ({ browser: b, ctx })))));
    const pages = [];
    for (const { ctx } of contexts) {
      const p = await ctx.newPage();
      pages.push(p);
      await p.goto(DASHBOARD_URL);
      await p.getByRole('button', { name: /totem sync/i }).click();
      await p.getByRole('button', { name: /manual/i }).click();
      await p.getByPlaceholder(/32/i).fill(TEST_SECRET);
      await p.getByRole('button', { name: /join/i }).click();
    }

    await pages[0].waitForTimeout(4000);
    for (const p of pages) {
      await expect(p.getByText(/PEERS:\s*4\/4/i)).toBeVisible();
    }

    const browser5 = await chromium.launch({ headless: true });
    const ctx5 = await browser5.newContext();
    const page5 = await ctx5.newPage();
    await page5.goto(DASHBOARD_URL);
    await page5.getByRole('button', { name: /totem sync/i }).click();
    await page5.getByRole('button', { name: /manual/i }).click();
    await page5.getByPlaceholder(/32/i).fill(TEST_SECRET);
    await page5.getByRole('button', { name: /join/i }).click();
    await page5.waitForTimeout(3000);

    await expect(page5.getByText(/topology full|k4 topology/i)).toBeVisible();
    await expect(page5.getByText(/error/i)).toBeVisible();

    for (const p of pages) {
      await expect(p.getByText(/PEERS:\s*4\/4/i)).toBeVisible();
    }

    await Promise.all([
      ...pages.map((p) => p.evaluate(() => (window as any).totem?.disconnect())),
      page5.evaluate(() => (window as any).totem?.disconnect()),
    ]);

    await Promise.all(contexts.map(({ ctx, browser }) => ctx.close().then(() => browser.close())));
    await ctx5.close();
    await browser5.close();
  });
});


