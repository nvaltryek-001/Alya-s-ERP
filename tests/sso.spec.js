import { test, expect } from '@playwright/test';

test('an invalid SSO pass is ignored and the sign-in page is shown', async ({ page }) => {
  await page.goto('/#sso=aaa.bbb.ccc');
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
  expect(page.url()).not.toContain('sso=');
});