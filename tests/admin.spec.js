import { test, expect } from './fixtures.js';

const open = async (page, name) => {
  await page.goto('/');
  await page.getByRole('button', { name: new RegExp(`^${name}$`) }).first().click();
};
const semesterFilter = (page) => page.locator('.filters select').nth(1);

test('students can be moved between semesters in bulk', async ({ page }) => {
  await open(page, 'Students');
  await semesterFilter(page).selectOption('7');
  await page.getByRole('button', { name: /Select all \d+ matching/ }).click();
  await expect(page.getByText('9 selected')).toBeVisible();

  await page.getByRole('button', { name: /Promote/ }).click();
  await expect(page.getByRole('alertdialog')).toContainText('9 student(s) will change semester');
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect(page.getByText('9 student(s) moved')).toBeVisible();

  await expect(page.getByText('No records found')).toBeVisible();
  await semesterFilter(page).selectOption('8');
  await expect(page.locator('tbody tr')).toHaveCount(5); // first page of 9

  // move a selection to a chosen semester
  await page.getByRole('button', { name: /Select all \d+ matching/ }).click();
  await page.getByLabel('Target semester').selectOption('6');
  await page.getByRole('button', { name: 'Move', exact: true }).click();
  await page.getByRole('button', { name: 'Apply' }).click();
  await semesterFilter(page).selectOption('6');
  await expect(page.locator('.table-footer')).toContainText('of 9 records');
});

test('bulk promote leaves semester 8 students unchanged', async ({ page }) => {
  await open(page, 'Students');
  await semesterFilter(page).selectOption('7');
  await page.getByRole('button', { name: /Select all/ }).click();
  await page.getByRole('button', { name: /Promote/ }).click();
  await page.getByRole('button', { name: 'Apply' }).click();
  await semesterFilter(page).selectOption('8');
  await page.getByRole('button', { name: /Select all/ }).click();
  await page.getByRole('button', { name: /Promote/ }).click();
  await expect(page.getByRole('alertdialog')).toContainText('0 student(s) will change semester and 9 will stay');
});

test('courses can be added, edited, moved in the curriculum and deleted', async ({ page }) => {
  await open(page, 'Courses and curriculum');
  await page.getByRole('button', { name: 'Add course' }).click();
  await page.getByLabel('Course code').fill('CS999');
  await page.getByLabel('Course title').fill('Quantum Computing');
  await page.getByRole('button', { name: 'Add course' }).last().click();
  await expect(page.getByText('Course added')).toBeVisible();

  const row = page.locator('tbody tr').filter({ hasText: 'CS999' });
  await row.getByRole('button', { name: 'Edit' }).click();
  await page.getByLabel('Course title').fill('Quantum Computing II');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.locator('tbody tr').filter({ hasText: 'Quantum Computing II' })).toBeVisible();

  await page.getByRole('button', { name: 'Curriculum', exact: true }).click();
  await page.getByLabel('Move CS999 to semester').selectOption('4');
  await expect(page.getByText('CS999 moved to Semester 4')).toBeVisible();

  await page.getByRole('button', { name: 'Courses', exact: true }).click();
  await expect(page.locator('tbody tr').filter({ hasText: 'CS999' })).toContainText('4');
  await page.locator('tbody tr').filter({ hasText: 'CS999' }).getByRole('button', { name: 'Delete' }).click();
  await page.getByRole('button', { name: 'Delete course' }).click();
  await expect(page.locator('tbody tr').filter({ hasText: 'CS999' })).toHaveCount(0);
});

test('a course used in the timetable cannot be deleted', async ({ page }) => {
  await open(page, 'Courses and curriculum');
  await page.locator('tbody tr').filter({ hasText: 'CS501' }).getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByText(/CS501 is used in 1 timetable slot/)).toBeVisible();
});

test('renaming faculty updates the timetable, and assigned faculty cannot be deleted', async ({ page }) => {
  await open(page, 'Faculty');
  const search = page.getByPlaceholder('Search students, faculty, courses');
  await search.fill('Kavitha');
  await page.locator('tbody tr').filter({ hasText: 'Dr. Kavitha Rao' }).getByRole('button', { name: 'Edit' }).click();
  await expect(page.getByLabel('Section')).toHaveCount(0); // faculty form has no semester or section
  await page.getByLabel('Full name').fill('Dr. Kavitha R. Rao');
  await page.getByRole('button', { name: 'Save changes' }).click();

  await page.getByRole('button', { name: /^Timetable$/ }).click();
  await expect(page.locator('tbody tr').filter({ hasText: 'Dr. Kavitha R. Rao' }).first()).toBeVisible();

  await page.getByRole('button', { name: /^Faculty$/ }).click();
  await page.getByPlaceholder('Search students, faculty, courses').fill('Suresh');
  await page.locator('tbody tr').filter({ hasText: 'Prof. Suresh Bhat' }).getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByText(/Prof. Suresh Bhat is assigned to courses/)).toBeVisible();
});

test('timetable blocks clashes and saves a valid slot', async ({ page }) => {
  await open(page, 'Timetable');
  await page.getByRole('button', { name: 'Add slot' }).click();
  await page.getByLabel('Room').fill('A-201'); // same room, faculty and section as Monday 09:00 CS501
  await page.getByRole('button', { name: 'Add slot' }).last().click();
  await expect(page.getByRole('alert')).toContainText('This slot clashes');
  await expect(page.getByRole('alert')).toContainText('Room A-201 is also used by');

  await page.getByLabel('Room').fill('Z-9');
  await page.getByLabel('Section').selectOption('D');
  await page.getByLabel('Faculty').selectOption('Prof. Suresh Bhat');
  await page.getByRole('button', { name: 'Add slot' }).last().click();
  await expect(page.getByText('Timetable slot added')).toBeVisible();
  await expect(page.locator('tbody tr').filter({ hasText: 'Z-9' })).toContainText('OK');
});

test('examinations can be edited and deleted', async ({ page }) => {
  await open(page, 'Examinations');
  const row = () => page.locator('tbody tr').filter({ hasText: 'EC503 · Digital Signal Processing' });
  await row().getByRole('button', { name: 'Edit' }).click();
  await page.getByLabel('Room / block').fill('Hall 7');
  await page.getByLabel('Status').selectOption('Paper pending');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('Examination updated')).toBeVisible();
  await expect(row()).toContainText('Hall 7');
  await expect(row()).toContainText('Paper pending');

  await row().getByRole('button', { name: 'Delete' }).click();
  await page.getByRole('button', { name: 'Delete examination' }).click();
  await expect(page.getByText('Examination deleted')).toBeVisible();
  await expect(row()).toHaveCount(0);
});

test('IA marks can be approved, unlocked and edited with validation', async ({ page }) => {
  await open(page, 'Internal assessment');
  const row = (code) => page.locator('tbody tr').filter({ hasText: code });

  await expect(row('IS503')).toContainText('Awaiting HOD approval');
  await row('IS503').getByRole('button', { name: 'Approve and lock' }).click();
  await expect(row('IS503')).toContainText('Locked');
  await row('IS503').getByRole('button', { name: 'Unlock' }).click();
  await expect(row('IS503')).toContainText('Draft');

  // IA-2 has no marks yet
  await page.getByRole('button', { name: 'IA-2', exact: true }).click();
  await row('CS501').getByRole('button', { name: 'Edit marks' }).click();
  const first = page.locator('.ia-marks input').first();
  await first.fill('60');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByRole('alert')).toContainText('must be between 0 and 50');
  await first.fill('45');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByRole('alert')).toContainText('cannot be Not started');
  await page.locator('.modal').getByLabel('Status').selectOption('Draft');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('CS501 IA-2 marks saved')).toBeVisible();
  await expect(row('CS501')).toContainText('1/3');

  // locking needs every student's marks
  await row('CS501').getByRole('button', { name: 'Edit marks' }).click();
  await page.locator('.modal').getByLabel('Status').selectOption('Locked');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByRole('alert')).toContainText('2 student(s) have no marks');
});

test('admin edits persist after reload and can be reset', async ({ page }) => {
  await open(page, 'Courses and curriculum');
  await page.getByRole('button', { name: 'Add course' }).click();
  await page.getByLabel('Course code').fill('CS998');
  await page.getByLabel('Course title').fill('Persistence Test');
  await page.getByRole('button', { name: 'Add course' }).last().click();
  await expect(page.getByText('Course added')).toBeVisible();

  await page.reload();
  await page.getByRole('button', { name: /^Courses and curriculum$/ }).first().click();
  await expect(page.locator('tbody tr').filter({ hasText: 'CS998' })).toBeVisible();

  await page.getByRole('button', { name: /Settings/ }).click();
  await page.getByRole('button', { name: 'Reset demo data' }).click();
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await page.getByRole('button', { name: /^Courses and curriculum$/ }).first().click();
  await expect(page.locator('tbody tr').filter({ hasText: 'CS998' })).toHaveCount(0);
});
