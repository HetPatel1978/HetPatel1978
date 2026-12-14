import { expect, test } from '@playwright/test';

test('hero: two-line headline, one subline and the résumé link, as plain text', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'I design AI systems, from research to production.',
  );
  await expect(
    page.getByText('AI/ML Engineer · M.S. in AI at Penn State, open to roles from Jan 2027.'),
  ).toBeVisible();
  await expect(page.getByRole('link', { name: /Download résumé/ })).toHaveAttribute(
    'href',
    '/resume.pdf',
  );
  await expect(page.getByRole('link', { name: /View projects/ })).toHaveAttribute(
    'href',
    '/projects',
  );
  // The name is always on screen in the header.
  await expect(page.locator('header .logo')).toContainText('Het A Patel');
});

test('hero is centered, has no highlight pill, and fills most of the first screen', async ({
  page,
}) => {
  await page.goto('/');
  const hero = page.locator('.hero');
  await expect(hero.locator('.hl, .pill')).toHaveCount(0);
  const m = await hero.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const mid = (s: string) => {
      const b = el.querySelector(s)!.getBoundingClientRect();
      return Math.round(b.left + b.width / 2);
    };
    const header = document.querySelector('header')!.getBoundingClientRect().height;
    return {
      share: (r.height + header) / innerHeight,
      centers: [mid('.l1'), mid('.l2'), mid('.sub'), mid('.ctas')],
      heroSize: parseFloat(getComputedStyle(el.querySelector('h1')!).fontSize),
      biggestBelow: Math.max(
        ...[...document.querySelectorAll('main h2')].map((h) =>
          parseFloat(getComputedStyle(h).fontSize),
        ),
      ),
    };
  });
  expect(m.share).toBeGreaterThan(0.85);
  for (const c of m.centers) expect(Math.abs(c - m.centers[0])).toBeLessThanOrEqual(2);
  expect(m.heroSize).toBeGreaterThan(m.biggestBelow);
});

test('the TULIP card keeps the simple diagram and links to the full pipeline figure', async ({
  page,
}) => {
  await page.goto('/');
  const card = page.locator('article.project', { hasText: 'TULIP monocular pipeline' });
  await expect(card.getByRole('img')).toHaveAttribute('aria-label', /single-camera video/);
  const link = card.getByRole('link', { name: /See the full pipeline/ });
  await expect(link).toHaveAttribute('href', '/research#monocular-3d-parkinsons-figure');
  await link.click();
  await expect(page).toHaveURL(/\/research#monocular-3d-parkinsons-figure$/);
  await expect(page.locator('#monocular-3d-parkinsons-figure')).toHaveAttribute(
    'aria-label',
    /multi-view teacher/,
  );
});

test('the page ends after Latest writing (no "More." section)', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'More.' })).toHaveCount(0);
  const last = await page.locator('main > section').last().getAttribute('aria-labelledby');
  expect(last).toBe('writing');
});

test('exactly 3 featured projects, in rank order, each with a described diagram', async ({
  page,
}) => {
  await page.goto('/');
  const section = page.getByRole('region', { name: /Featured projects/ });
  const titles = await section.getByRole('heading', { level: 3 }).allTextContents();
  expect(titles.map((t) => t.trim())).toEqual([
    'NHTSA Defect Signal Agent',
    'TULIP monocular pipeline',
    'TokenForge',
  ]);
  const figures = section.locator('figure[role="img"]');
  await expect(figures).toHaveCount(3);
  for (const f of await figures.all()) {
    expect((await f.getAttribute('aria-label'))?.length).toBeGreaterThan(20);
  }
});

test('"All projects" and "All posts" sit on the right edge of the content', async ({ page }) => {
  await page.goto('/');
  for (const [name, section] of [
    ['All projects', /Featured projects/],
    ['All posts', /Latest writing/],
  ] as const) {
    const region = page.getByRole('region', { name: section });
    const link = region.getByRole('link', { name });
    const grid = region.locator('ol, ul').first();
    const [l, g] = await Promise.all([link.boundingBox(), grid.boundingBox()]);
    expect(Math.abs(l!.x + l!.width - (g!.x + g!.width)), name).toBeLessThan(2);
  }
});

test('latest writing shows 3 posts', async ({ page }) => {
  await page.goto('/');
  const section = page.getByRole('region', { name: /Latest writing/ });
  await expect(section.locator('ul.posts > li')).toHaveCount(3);
});

const STATS = [
  ['3', 'Publications, 2 in journals'],
  ['74.9%', 'Fewer manual AML reviews at TrueFlag'],
  ['800+', 'Live video feeds scaled at VMukti'],
  ['~7.8×', 'Faster generation, TokenForge'],
  ['2', 'Hackathon finishes this fall, 1 win'],
];

test('numbers section shows the five stats from the old site and settles on exact values', async ({
  page,
}) => {
  await page.goto('/');
  const items = page.locator('[data-stats] > li');
  await expect(items).toHaveCount(5);
  await items.first().scrollIntoViewIfNeeded();
  for (const [i, [value, label]] of STATS.entries()) {
    await expect(items.nth(i).locator('[data-count]')).toHaveText(value, { timeout: 4000 });
    await expect(items.nth(i).locator('.l')).toHaveText(label);
  }
  // Screen readers get the final value, never the counting text.
  await expect(page.getByRole('region', { name: 'Highlights' })).toContainText('74.9%');
});

test.describe('on a small phone', () => {
  test('diagram labels stay readable (narrow layout, labels at least 11px)', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    const sizes = await page.evaluate(() =>
      [...document.querySelectorAll('.dg-well svg.dg')]
        .filter((svg) => svg.getBoundingClientRect().width > 0)
        .map((svg) => {
          const scale =
            svg.getBoundingClientRect().width / (svg as SVGSVGElement).viewBox.baseVal.width;
          return parseFloat(getComputedStyle(svg.querySelector('.cap')!).fontSize) * scale;
        }),
    );
    expect(sizes).toHaveLength(3);
    for (const px of sizes) expect(px).toBeGreaterThanOrEqual(11);
  });

  test.use({ viewport: { width: 375, height: 667 } });
  test('résumé link is above the fold and nothing scrolls sideways', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('link', { name: /Download résumé/ }).first()).toBeInViewport();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('every section, number and diagram part is visible as static content', async ({ page }) => {
    await page.goto('/');
    const hidden = await page.evaluate(
      () =>
        [...document.querySelectorAll('.reveal, .dg-well .st')].filter(
          (el) => getComputedStyle(el).opacity === '0',
        ).length,
    );
    expect(hidden).toBe(0);
    await expect(page.locator('[data-count]')).toHaveText(STATS.map(([v]) => v));
  });
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('nothing animates and everything is shown at once', async ({ page }) => {
    await page.goto('/');
    const moving = await page.evaluate(
      () =>
        [...document.querySelectorAll('*')].filter((el) => {
          const s = getComputedStyle(el);
          return s.animationName !== 'none' || parseFloat(s.transitionDuration) > 0;
        }).length,
    );
    expect(moving).toBe(0);
    const hidden = await page.evaluate(
      () =>
        [...document.querySelectorAll('.reveal, .dg-well .st')].filter(
          (el) => getComputedStyle(el).opacity === '0',
        ).length,
    );
    expect(hidden).toBe(0);
    await expect(page.locator('[data-count]')).toHaveText(STATS.map(([v]) => v));
  });
});
