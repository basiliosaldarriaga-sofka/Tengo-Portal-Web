import { test } from '@playwright/test';

test.use({ storageState: '.auth/user.json' });

test('explorar home', async ({ page }) => {
  await page.goto('/home');
  console.log(await page.locator('body').ariaSnapshot());
});