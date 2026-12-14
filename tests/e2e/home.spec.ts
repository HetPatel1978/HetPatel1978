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

test('the eval demo shows no exact scores', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('[data-evals]');
  await expect(card).toBeVisible();
  const text = (await card.locator('..').innerText()) + (await card.innerText());
  expect(text).not.toMatch(/\d\.\d|\d+\s*\/\s*\d+|test questions/);
});

test('demos work from the keyboard', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'WebKit does not Tab to buttons by default');
  await page.goto('/');
  // Eval: switching to v1 by keyboard flags checks below the bar, in text not just color.
  const v1 = page.getByRole('button', { name: 'v1' });
  await v1.focus();
  await page.keyboard.press('Enter');
  await expect(v1).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.ev-foot .pass')).toHaveText('3 checks below the bar');
  // RAG: focusing a citation highlights its source.
  const cite = page.locator('.cite[data-cite="2"]');
  await cite.focus();
  await expect(page.locator('#src-2')).toHaveClass(/\bon\b/);
  // Trace: once played, Replay is a real button that runs it again.
  await page.locator('[data-trace]').scrollIntoViewIfNeeded();
  const replay = page.getByRole('button', { name: 'Replay the agent trace' });
  await expect(replay).toBeVisible({ timeout: 5000 });
  await replay.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-trace-status]')).toHaveText('4 steps · done', {
    timeout: 5000,
  });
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

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('every section, demo step and diagram part is visible as static content', async ({
    page,
  }) => {
    await page.goto('/');
    const hidden = await page.evaluate(
      () =>
        [...document.querySelectorAll('.reveal, .trace li, .viz .st, .fill')].filter((el) => {
          const s = getComputedStyle(el);
          return s.opacity === '0' || s.width === '0px';
        }).length,
    );
    expect(hidden).toBe(0);
    await expect(page.locator('.trace li')).toHaveCount(6);
    await expect(page.locator('.ev-st')).toHaveText([
      'above bar',
      'above bar',
      'above bar',
      'above bar',
    ]);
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
        [...document.querySelectorAll('.reveal, .trace li, .viz .st')].filter(
          (el) => getComputedStyle(el).opacity === '0',
        ).length,
    );
    expect(hidden).toBe(0);
  });
});
