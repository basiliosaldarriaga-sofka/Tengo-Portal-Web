import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

test('Login con usuario y clave incorrectos', async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.goto();
  await loginPage.login('qwer', 'qwer1234');

  await loginPage.expectErrorLogin();
  await loginPage.cerrarErrorLogin();

  await expect(page).toHaveURL(/login/);
});