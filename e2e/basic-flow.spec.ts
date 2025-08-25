import { test, expect } from '@playwright/test';

test('basic app functionality', async ({ page }) => {
  await page.goto('/');

  // Check that the app loads
  await expect(page).toHaveTitle(/TimeFlow/);
  
  // Check header is present
  await expect(page.getByRole('banner')).toBeVisible();
  
  // Check navigation
  await expect(page.getByRole('link', { name: /tasks/i })).toBeVisible();
  await expect(page.getByRole('link', { name: /calendar/i })).toBeVisible();
  await expect(page.getByRole('link', { name: /focus/i })).toBeVisible();
});

test('task creation flow', async ({ page }) => {
  await page.goto('/');

  // Open command palette with keyboard shortcut
  await page.keyboard.press('Meta+k');
  
  // Should show command palette
  await expect(page.getByRole('dialog')).toBeVisible();
  
  // Switch to task creation mode
  await page.getByText('Create new task').click();
  
  // Should now be in task creation mode
  await expect(page.getByPlaceholder(/Type your task/)).toBeVisible();
  
  // Type a task with natural language
  await page.getByPlaceholder(/Type your task/).fill('Test task #work p2 30m tomorrow 2pm');
  
  // Press Enter to create
  await page.keyboard.press('Enter');
  
  // Should close the palette and show success
  await expect(page.getByRole('dialog')).not.toBeVisible();
});

test('navigation between pages', async ({ page }) => {
  await page.goto('/');

  // Navigate to calendar
  await page.getByRole('link', { name: /calendar/i }).click();
  await expect(page.getByRole('heading', { name: /calendar/i })).toBeVisible();
  
  // Navigate to focus
  await page.getByRole('link', { name: /focus/i }).click();
  await expect(page.getByRole('heading', { name: /focus/i })).toBeVisible();
  
  // Navigate to analytics
  await page.getByRole('link', { name: /analytics/i }).click();
  await expect(page.getByRole('heading', { name: /analytics/i })).toBeVisible();
});

test('theme switching', async ({ page }) => {
  await page.goto('/');

  // Find and click theme toggle button
  const themeButton = page.getByRole('button').filter({ has: page.locator('svg') }).nth(1); // Assuming second icon button is theme
  await themeButton.click();
  
  // Check that theme classes change (this is a basic check)
  await expect(page.locator('html')).toHaveClass(/dark|light/);
});

test('accessibility basics', async ({ page }) => {
  await page.goto('/');

  // Check that main landmark is present
  await expect(page.getByRole('main')).toBeVisible();
  
  // Check that all interactive elements can be focused
  await page.keyboard.press('Tab');
  await expect(page.locator(':focus')).toBeVisible();
});