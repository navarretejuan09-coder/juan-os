const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('portfolio sections open and close from desktop icons', async ({ page }) => {
  await page.locator('[data-open="about"].tile').click();
  await expect(page.locator('#dialog')).toBeVisible();
  await expect(page.locator('#dialog-title')).toHaveText('About Me');
  await page.getByRole('button', { name: 'Close window' }).click();
  await expect(page.locator('#dialog')).toBeHidden();
});

test('Start menu opens a portfolio section', async ({ page }) => {
  await page.getByRole('button', { name: /Start/ }).click();
  await expect(page.locator('#start-menu')).toBeVisible();
  await page.locator('#start-menu [data-open="experience"]').click();
  await expect(page.locator('#dialog')).toBeVisible();
  await expect(page.locator('#dialog-title')).toHaveText('Experience');
});

test('DevWord accepts on-screen keyboard input', async ({ page }) => {
  await page.locator('#launch-devword').click();
  await expect(page.locator('#dialog-title')).toContainText('DevWord');
  await page.getByRole('button', { name: 'A', exact: true }).click();
  await expect(page.locator('#gw-board .game-row').first()).toContainText('A');
});

test('Stapley helper controls work with real pointer clicks', async ({ page }) => {
  await page.getByRole('button', { name: 'Quiet' }).click();
  await expect(page.locator('#stapley')).toHaveClass(/is-quiet/);
  await page.getByRole('button', { name: 'Stapley', exact: true }).click();
  await expect(page.locator('#stapley')).not.toHaveClass(/is-quiet/);
  await page.getByRole('button', { name: 'Hide Stapley\'s speech bubble' }).click();
  await expect(page.locator('#stapley')).toHaveClass(/is-hidden/);
  await page.getByRole('button', { name: 'Stapley', exact: true }).click();
  await expect(page.locator('#stapley')).not.toHaveClass(/is-hidden/);
});

test('mobile viewport has no horizontal overflow and key controls remain usable', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Mobile layout assertion runs in the Pixel 7 project.');
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth
  }));
  expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport);
  await page.locator('[data-open="about"].tile').click();
  await expect(page.locator('#dialog')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Close window' })).toBeVisible();
});
