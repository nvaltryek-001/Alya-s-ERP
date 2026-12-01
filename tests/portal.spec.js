import { test, expect } from '@playwright/test';

async function signIn(page, role, id, password) {
  await page.goto('/');
  await page.getByRole('tab', { name: role }).click();
  await page.getByLabel(role === 'Parent' ? "Ward's USN" : role === 'Faculty' ? 'Employee ID' : 'USN', { exact: true }).fill(id);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  const code = await page.getByTestId('demo-otp').locator('b').innerText();
  await page.getByLabel('6-digit code').fill(code);
  await page.getByRole('button', { name: 'Verify and continue' }).click();
}

test('student sees only their own dashboard', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await signIn(page, 'Student', '4AL23CS012', 'Student@123');
  await expect(page.getByRole('heading', { name: 'My dashboard' })).toBeVisible();
  await expect(page.locator('.signed-in')).toContainText('Ananya Shetty · 4AL23CS012');
  await expect(page.getByText('79.9%').first()).toBeVisible();
  await expect(page.getByText("Today's classes")).toBeVisible();
  // no admin-only navigation
  await expect(page.getByRole('button', { name: 'Students' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Settings/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'Progress report' }).first().click();
  await expect(page.getByRole('heading', { name: 'Progress report' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('parent gets a view-only ward dashboard', async ({ page }) => {
  await signIn(page, 'Parent', '4AL23CS012', 'Parent@123');
  await expect(page.getByRole('heading', { name: "Ananya's progress" })).toBeVisible();
  await expect(page.locator('.signed-in')).toContainText('View-only access');
  await expect(page.getByText('Recent absences')).toBeVisible();
  await page.getByRole('button', { name: 'Contact mentor' }).first().click();
  await page.getByLabel('Subject').fill('Attendance');
  await page.getByLabel('Message').fill('Please call me.');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByText('Message sent to Prof. Suresh Bhat')).toBeVisible();
});

test('non-admin faculty gets the teaching overview, not the admin console', async ({ page }) => {
  await signIn(page, 'Faculty', 'FAC0412', 'Faculty@123');
  await expect(page.getByRole('heading', { name: 'Teaching overview' })).toBeVisible();
  await expect(page.locator('.signed-in')).toContainText('Prof. Rohini Nayak · FAC0412');
  await expect(page.getByText('Attendance by class')).toBeVisible();
  await expect(page.getByRole('button', { name: /Settings/ })).toHaveCount(0);
  await page.getByLabel('Class').selectOption('cc');
  await expect(page.getByText('71.5%')).toBeVisible();
});

test('admin faculty gets the full administrator console', async ({ page }) => {
  await signIn(page, 'Faculty', 'FAC101', 'Faculty@123');
  await expect(page.getByRole('heading', { name: 'Academic operations' })).toBeVisible();
  await expect(page.locator('.signed-in')).toContainText('Administrator');
  await expect(page.getByRole('button', { name: /Settings/ })).toBeVisible();
});

test('a tampered session cannot grant admin rights', async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.setItem('saptham-erp-session', JSON.stringify({ id: 'FAC0412', role: 'faculty', admin: true, expiresAt: Date.now() + 3600000 }));
  });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Teaching overview' })).toBeVisible();
});

test('student examinations page shows IA, semester-end marks and GPA', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await signIn(page, 'Student', '4AL23CS012', 'Student@123');

  // marks now live under Examinations, not a separate Internal assessment page
  await expect(page.getByRole('button', { name: 'Internal assessment' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Examinations' }).first().click();

  await expect(page.getByRole('heading', { name: 'Examinations', exact: true })).toBeVisible();
  await expect(page.getByText('8.54', { exact: true }).first()).toBeVisible(); // CGPA
  await expect(page.getByText('71', { exact: true }).first()).toBeVisible(); // credits earned

  // every semester is listed, with the current one still open
  const row = (n) => page.locator('tbody tr').filter({ hasText: `Semester ${n}` });
  await expect(row(1)).toContainText('8.17');
  await expect(row(4)).toContainText('8.67');
  await expect(row(4)).toContainText('Pass');
  await expect(row(5)).toContainText('In progress');

  await row(4).getByRole('button', { name: 'View report card ↗' }).click();
  await expect(page.getByRole('heading', { name: 'Semester 4 report card' })).toBeVisible();
  const card = page.locator('.report-card');
  await expect(card).toContainText('4AL23CS012');
  const algo = card.locator('tbody tr').filter({ hasText: 'Design and Analysis of Algorithms' });
  await expect(algo).toContainText('46'); // CIE: average of IA-1 45 and IA-2 46
  await expect(algo).toContainText('43'); // SEE
  await expect(algo).toContainText('89'); // total
  await expect(algo).toContainText('A+');
  await expect(page.locator('.report-foot')).toContainText('8.67');
  await expect(page.locator('.report-foot')).toContainText('8.54');

  await page.getByRole('button', { name: '← Back to results' }).click();
  await expect(page.getByRole('heading', { name: 'Examinations', exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test('the in-progress semester report card has no SGPA yet', async ({ page }) => {
  await signIn(page, 'Student', '4AL23CS012', 'Student@123');
  await page.getByRole('button', { name: 'Examinations' }).first().click();
  await page.locator('tbody tr').filter({ hasText: 'Semester 5' }).getByRole('button', { name: 'View report card ↗' }).click();

  const card = page.locator('.report-card');
  const os = card.locator('tbody tr').filter({ hasText: 'Operating Systems Lab' });
  await expect(os).toContainText('Pending'); // no IA-2 or SEE yet
  await expect(page.locator('.report-foot')).toContainText('In progress');
  await expect(card).toContainText('have not been held yet');
});

test('parent can open the ward report card', async ({ page }) => {
  await signIn(page, 'Parent', '4AL23CS012', 'Parent@123');
  await expect(page.getByRole('button', { name: 'Internal assessment' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Examinations' }).first().click();
  await page.locator('tbody tr').filter({ hasText: 'Semester 3' }).getByRole('button', { name: 'View report card ↗' }).click();
  await expect(page.getByRole('heading', { name: 'Semester 3 report card' })).toBeVisible();
  await expect(page.locator('.report-foot')).toContainText('8.82');
});

test('faculty keeps its own internal assessment page', async ({ page }) => {
  await signIn(page, 'Faculty', 'FAC0412', 'Faculty@123');
  await page.getByRole('button', { name: 'Internal assessment' }).first().click();
  await expect(page.getByRole('heading', { name: 'Internal assessment' })).toBeVisible();
  await expect(page.getByText('marks entry by class')).toBeVisible();
});
