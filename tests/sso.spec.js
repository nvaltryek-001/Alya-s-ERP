import { test, expect } from '@playwright/test';
import { createPrivateKey, sign } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';

const envPath = 'N:/saptham-ai-website/.env.local';
const b = (x) => Buffer.from(x).toString('base64url');
function pass({ role = 'Student', aud = 'saptham-degree-college-erp', exp = 3600 } = {}) {
  const line = readFileSync(envPath, 'utf8').split(/\r?\n/).find((l) => l.startsWith('DEMO_SSO_PRIVATE_KEY='));
  const raw = line.split('=').slice(1).join('=').trim().replace(/^["']|["']$/g, '');
  const key = createPrivateKey({ key: JSON.parse(Buffer.from(raw, 'base64').toString('utf8')), format: 'jwk' });
  const now = Math.floor(Date.now() / 1000);
  const h = b(JSON.stringify({ alg: 'ES256', typ: 'JWT' }));
  const p = b(JSON.stringify({ iss: 'sapthamai.com', aud, role, sub: 't@x.com', iat: now, exp: now + exp }));
  const sig = sign('sha256', Buffer.from(`${h}.${p}`), { key, dsaEncoding: 'ieee-p1363' });
  return `${h}.${p}.${b(sig)}`;
}
const signIn = (page) => page.getByRole('heading', { name: 'Sign in' });
test.skip(!existsSync(envPath), 'website .env.local not found');

for (const role of ['Student', 'Parent', 'Lecturer', 'Admin', 'Principal']) {
  test(`valid pass logs in as ${role}`, async ({ page }) => {
    await page.goto('/#sso=' + pass({ role }));
    await page.waitForLoadState('networkidle');
    await expect(signIn(page)).not.toBeVisible();
    expect(page.url()).not.toContain('sso=');
    await page.reload();
    await expect(signIn(page)).not.toBeVisible();
  });
}
test('expired pass is rejected', async ({ page }) => {
  await page.goto('/#sso=' + pass({ exp: -60 }));
  await expect(signIn(page)).toBeVisible();
});
test('PU-audience pass is rejected', async ({ page }) => {
  await page.goto('/#sso=' + pass({ aud: 'saptham-pu-college-erp' }));
  await expect(signIn(page)).toBeVisible();
});
test('unknown role is rejected', async ({ page }) => {
  await page.goto('/#sso=' + pass({ role: 'Hacker' }));
  await expect(signIn(page)).toBeVisible();
});
test('tampered pass is rejected', async ({ page }) => {
  const t = pass(); const [h, p, s] = t.split('.');
  await page.goto('/#sso=' + `${h}.${p}.${s.slice(0, -2)}AA`);
  await expect(signIn(page)).toBeVisible();
});