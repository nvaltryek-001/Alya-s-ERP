import { test, expect } from '@playwright/test';

test('wrong password shows error, correct login needs OTP, sign out returns to login', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();

  await page.getByRole('tab', { name: 'Faculty' }).click();
  await page.getByLabel('Employee ID').fill('FAC101');
  await page.getByLabel('Password').fill('wrong');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('alert')).toContainText("couldn't sign you in");

  await page.getByLabel('Password').fill('Faculty@123');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { name: 'Enter verification code' })).toBeVisible();

  await page.getByLabel('6-digit code').fill('000000');
  await page.getByRole('button', { name: 'Verify and continue' }).click();
  await expect(page.getByText("isn't right")).toBeVisible();

  const code = await page.getByTestId('demo-otp').locator('b').innerText();
  await page.getByLabel('6-digit code').fill(code);
  await page.getByRole('button', { name: 'Verify and continue' }).click();
  await expect(page.locator('.signed-in')).toContainText('Dr. Kavitha Rao');

  await page.reload();
  await expect(page.locator('.signed-in')).toContainText('Dr. Kavitha Rao');
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
});

test('password reset flow', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Forgot password?' }).click();
  await page.getByLabel('USN, employee ID or official email').fill('4AL23CS012');
  await page.getByRole('button', { name: 'Send reset link' }).click();
  await expect(page.getByRole('heading', { name: 'Check your email' })).toBeVisible();
});

test('parent signs in with ward USN', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('tab', { name: 'Parent' }).click();
  await page.getByLabel("Ward's USN").fill('4AL23CS012');
  await page.getByLabel('Password').fill('Parent@123');
  await page.getByRole('button', { name: 'Sign in' }).click();
  const code = await page.getByTestId('demo-otp').locator('b').innerText();
  await page.getByLabel('6-digit code').fill(code);
  await page.getByRole('button', { name: 'Verify and continue' }).click();
  await expect(page.locator('.signed-in')).toContainText('Ramesh Shetty');
});
