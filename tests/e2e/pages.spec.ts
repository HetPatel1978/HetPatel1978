import { expect, test } from '@playwright/test';

test('research lists 4 entries, highlights Het, and keeps our preliminary results out', async ({
  page,
}) => {
  await page.goto('/research');
  await expect(page.locator('article.pub')).toHaveCount(4);
  await expect(page.locator('article.pub strong', { hasText: 'H. Patel' })).toHaveCount(4);
  const pd = page.locator('article.pub', { hasText: "Parkinson's Disease" });
  await expect(pd).toContainText('In preparation');
  // The full TULIP pipeline diagram, described for screen readers.
  await expect(pd.getByRole('img')).toHaveAttribute('aria-label', /multi-view teacher/);
  await pd.getByText('Abstract').click();
  await expect(pd.locator('.abstract')).toBeVisible();
  await expect(pd.locator('.abstract')).not.toContainText('%');
  await expect(pd.getByRole('link', { name: /^Paper/ })).toHaveCount(0);
  await expect(
    page
      .locator('article.pub', { hasText: 'DNA Data Storage' })
      .getByRole('link', { name: /^Paper/ }),
  ).toHaveAttribute('href', 'https://doi.org/10.22214/ijraset.2025.73089');
});

test('every paper has a full-width diagram and one line of metadata in the body font', async ({
  page,
}) => {
  await page.goto('/research');
  const cards = page.locator('article.pub');
  await expect(cards.locator('figure.dg-well[role="img"]')).toHaveCount(4);
  for (const card of await cards.all()) {
    const fit = await card.evaluate((el) => {
      const cs = getComputedStyle(el);
      const inner = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      return Math.abs(el.querySelector('figure.dg-well')!.getBoundingClientRect().width - inner);
    });
    expect(fit).toBeLessThan(2);
    const meta = card.locator('.meta');
    expect(await meta.evaluate((el) => getComputedStyle(el).fontFamily)).not.toMatch(/mono/i);
    const text = (await meta.textContent())!.replace(/\s+/g, ' ').trim();
    expect(text.split(' · ')).toHaveLength(3);
    expect(text).not.toMatch(/Manuscript|internal technical report/);
  }
  await expect(cards.filter({ hasText: "Parkinson's" }).locator('.meta')).toHaveText(
    'In preparation, completing Dec 2026 · IEEE Journal of Biomedical and Health Informatics · 2026',
  );
});

test('experience lists 4 roles with current role first, plus education and honors', async ({
  page,
}) => {
  await page.goto('/experience');
  const roles = await page.locator('article.job h3').allTextContents();
  expect(roles).toHaveLength(4);
  expect(roles[0]).toContain('Think Lab');
  await expect(page.locator('article.job', { hasText: 'Think Lab' })).not.toContainText('%');
  await expect(
    page.getByRole('heading', { name: 'The Pennsylvania State University' }),
  ).toBeVisible();
  await expect(page.getByRole('region', { name: /Honors/ }).locator('li')).toHaveCount(4);
});

test('about has the bio, an optimized portrait with alt text, and the résumé', async ({ page }) => {
  await page.goto('/about');
  // The portrait lives in the profile column on every page (Base.astro).
  const img = page.getByRole('complementary', { name: 'Profile' }).getByRole('img', {
    name: 'Portrait of Het A Patel',
  });
  await expect(img).toBeVisible();
  expect(await img.getAttribute('src')).toMatch(/\.(webp|avif)/);
  expect(await img.getAttribute('width')).toBeTruthy();
  await expect(page.getByRole('link', { name: 'Download résumé (PDF)' })).toHaveAttribute(
    'href',
    '/resume.pdf',
  );
});

test.describe('contact without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('links work and copy buttons stay hidden', async ({ page }) => {
    await page.goto('/contact');
    await expect(
      page.getByRole('main').getByRole('link', { name: 'hetp2030@gmail.com' }),
    ).toHaveAttribute('href', 'mailto:hetp2030@gmail.com');
    await expect(
      page.getByRole('main').getByRole('link', { name: 'Download résumé (PDF)' }),
    ).toBeVisible();
    await expect(page.getByRole('button', { name: /Copy/ })).toHaveCount(0);
  });
});

test('copy button copies the email and announces it', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'clipboard permissions are Chromium-only in Playwright');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/contact');
  await page.getByRole('button', { name: 'Copy email address' }).click();
  await expect(page.locator('[data-copy-status]')).toHaveText('Copied email address.');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('hetp2030@gmail.com');
});

test('every paper diagram uses the same frame, with no equations or tables', async ({ page }) => {
  await page.goto('/research');
  const figures = page.locator('figure.dg-well');
  await expect(figures).toHaveCount(4);
  const boxes = await figures.evaluateAll((els) =>
    els.map((el) => ({
      viewBox: el.querySelector('svg.dg-w')?.getAttribute('viewBox')?.split(' ')[2],
      width: Math.round(el.getBoundingClientRect().width),
      extras: el.querySelectorAll('foreignObject, table').length,
    })),
  );
  for (const b of boxes) {
    expect(b).toEqual({ viewBox: '860', width: boxes[0].width, extras: 0 });
  }
});
