import { expect, test } from '@playwright/test';
import { expectNoA11yViolations } from './helpers';

const ALL = [
  'NHTSA Defect Signal Agent',
  'TULIP monocular pipeline',
  'TokenForge',
  'Sealed',
  'TrueFlag AI',
  'Aksibu Mini',
  'Supply Chain Risk Cascade Detection',
  'OfflineGPT',
];

test('projects page lists all 8 projects in the same card format', async ({ page }) => {
  await page.goto('/projects');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Projects');
  const cards = page.locator('article.card');
  await expect(cards).toHaveCount(8);
  const titles = await page.getByRole('heading', { level: 2 }).allTextContents();
  expect(titles.map((t) => t.replace('in progress', '').trim()).sort()).toEqual([...ALL].sort());
  for (const card of await cards.all()) {
    await expect(card.locator('.summary')).not.toBeEmpty();
    await expect(card.getByRole('list', { name: 'Tech stack' })).toBeVisible();
    await expect(card.locator('time')).toHaveAttribute('datetime', /^\d{4}-\d{2}$/);
  }
});

test('TULIP card has no results and no code link, and links to research', async ({ page }) => {
  await page.goto('/projects');
  const tulip = page.locator('article.card', { hasText: 'TULIP monocular pipeline' });
  await expect(tulip.locator('.result')).toHaveCount(0);
  await expect(tulip.getByRole('link', { name: /^Code/ })).toHaveCount(0);
  await expect(tulip.getByRole('link', { name: /^See the full pipeline/ })).toHaveAttribute(
    'href',
    '/research#monocular-3d-parkinsons-figure',
  );
  await expect(tulip).not.toContainText('%');
});

test('NHTSA card is marked in progress with no result line', async ({ page }) => {
  await page.goto('/projects');
  const card = page.locator('article.card', { hasText: 'NHTSA Defect Signal Agent' });
  await expect(card.locator('.badge')).toHaveText('in progress');
  await expect(card.locator('.result')).toHaveCount(0);
});

for (const scheme of ['dark', 'light'] as const) {
  test(`no axe violations on /projects (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto('/projects');
    await expectNoA11yViolations(page);
  });
}
