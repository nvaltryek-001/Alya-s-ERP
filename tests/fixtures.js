import { test as base, expect } from '@playwright/test';

// Existing ERP tests start as the admin faculty account (full console).
export const test = base.extend({
  page: async ({ page }, use) => {
    await page.addInitScript(() => {
      sessionStorage.setItem('saptham-erp-session', JSON.stringify({
        id: 'FAC101', role: 'faculty', expiresAt: Date.now() + 3600000,
      }));
    });
    await use(page);
  },
});
export { expect };
