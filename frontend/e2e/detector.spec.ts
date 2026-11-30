import { test, expect } from '@playwright/test';

test.describe('VeritasAI E2E User Journey', () => {
  test('Home page displays hero and navigation links', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/VeritasAI/i);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/AI-Like vs. Human-Like/i);
    await expect(page.getByRole('link', { name: /Open Detector/i })).toBeVisible();
  });

  test('Detector page enforces word counter and quick samples', async ({ page }) => {
    await page.goto('/detector');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/AI Text Detection Studio/i);

    // Click sample button
    const aiSampleBtn = page.getByRole('button', { name: /AI Essay/i });
    await expect(aiSampleBtn).toBeVisible();
    await aiSampleBtn.click();

    // Verify textarea has content and counter updates
    const textarea = page.locator('textarea');
    await expect(textarea).not.toBeEmpty();
    await expect(page.getByText(/Input Size: \d+ \/ 30,000 words/i)).toBeVisible();
  });

  test('Methodology and Privacy pages render without errors', async ({ page }) => {
    await page.goto('/methodology');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Detection Methodology/i);

    await page.goto('/privacy');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Privacy Architecture/i);

    await page.goto('/about');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/About VeritasAI/i);
  });
});
