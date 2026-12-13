import { expect, test } from '@playwright/test';
import { expectNoA11yViolations } from './helpers';

test('writing page lists Medium posts with dates and a profile link', async ({ page }) => {
  await page.goto('/writing');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Writing');
  const posts = page.locator('ul.posts > li');
  const n = await posts.count();
  expect(n).toBeGreaterThanOrEqual(1);
  expect(n).toBeLessThanOrEqual(10);
  for (const post of await posts.all()) {
    await expect(post.locator('time')).toHaveAttribute('datetime', /^\d{4}-\d{2}-\d{2}T/);
    const href = await post.getByRole('link').first().getAttribute('href');
    expect(href).toMatch(/^https:\/\//);
    expect(href).not.toContain('source=');
  }
  await expect(page.getByRole('link', { name: 'All posts on Medium →' })).toHaveAttribute(
    'href',
    'https://medium.com/@hetp2030',
  );
  await expect(page.getByText('Loading')).toHaveCount(0);
});

for (const scheme of ['dark', 'light'] as const) {
  test(`no axe violations on /writing (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto('/writing');
    await expectNoA11yViolations(page);
  });
}
