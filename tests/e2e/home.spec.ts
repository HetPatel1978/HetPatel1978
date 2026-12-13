import { expect, test } from '@playwright/test';

test('hero shows name, role, availability and résumé link as plain text', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Het A Patel');
  await expect(
    page.getByText('AI/ML Engineer · agents, LLM systems, computer vision'),
  ).toBeVisible();
  await expect(
    page.getByText('Open to full-time AI/ML Engineer roles from January 2027'),
  ).toBeVisible();
  await expect(page.getByRole('link', { name: /Download résumé/ })).toHaveAttribute(
    'href',
    '/resume.pdf',
  );
});

test('exactly 3 featured projects, in rank order', async ({ page }) => {
  await page.goto('/');
  const section = page.getByRole('region', { name: /featured projects/ });
  const titles = await section.getByRole('heading', { level: 3 }).allTextContents();
  expect(titles.map((t) => t.replace('in progress', '').trim())).toEqual([
    'NHTSA Defect Signal Agent',
    'TULIP monocular pipeline',
    'TokenForge',
  ]);
});

test('latest writing shows 3 posts', async ({ page }) => {
  await page.goto('/');
  const section = page.getByRole('region', { name: /latest writing/ });
  await expect(section.locator('ul.posts > li')).toHaveCount(3);
});

test.describe('on a small phone', () => {
  test.use({ viewport: { width: 375, height: 667 } });
  test('résumé link is above the fold and nothing scrolls sideways', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('link', { name: /Download résumé/ }).first()).toBeInViewport();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
  });
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('the cursor does not animate', async ({ page }) => {
    await page.goto('/');
    const anim = await page.locator('.cursor').evaluate((el) => getComputedStyle(el).animationName);
    expect(anim).toBe('none');
  });
});
