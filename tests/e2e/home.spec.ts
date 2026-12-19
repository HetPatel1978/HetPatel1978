import { expect, test } from '@playwright/test';

// Home is an encyclopedia-style article (design/wiki/home.html, approved 2026-12-18).

test('article: title, hiring note, lead and the résumé one click away', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Het A Patel');
  await expect(page.getByText('From hetapatel.com, the portfolio of Het A Patel')).toBeVisible();
  const hat = page.locator('.hat');
  await expect(hat).toContainText('Hiring for an AI/ML role?');
  await expect(hat.getByRole('link', { name: 'Download the résumé (PDF)' })).toHaveAttribute(
    'href',
    '/resume.pdf',
  );
  await expect(hat.getByRole('link', { name: 'email Het' })).toHaveAttribute(
    'href',
    'mailto:hetp2030@gmail.com',
  );
  await expect(page.locator('main')).toContainText('is an AI/ML engineer who builds agents');
  // The header résumé button is on every screen size.
  await expect(page.locator('header').getByRole('link', { name: /Résumé/ })).toHaveAttribute(
    'href',
    '/resume.pdf',
  );
});

test('infobox: portrait with alt text, open-to-work status, contact links and résumé', async ({
  page,
}) => {
  await page.goto('/');
  const box = page.getByRole('complementary', { name: 'Het A Patel' });
  await expect(box.getByRole('img', { name: 'Portrait of Het A Patel' })).toBeVisible();
  await expect(box).toContainText('Open to work');
  await expect(box).toContainText('Open to full-time AI/ML Engineer roles from January 2027');
  for (const [name, href] of [
    ['hetp2030@gmail.com', 'mailto:hetp2030@gmail.com'],
    ['in/hetpatel093', 'https://www.linkedin.com/in/hetpatel093'],
    ['HetPatel1978', 'https://github.com/HetPatel1978'],
    ['Download résumé (PDF)', '/resume.pdf'],
  ]) {
    await expect(box.getByRole('link', { name, exact: true })).toHaveAttribute('href', href);
  }
});

test('contents box links to every section in order', async ({ page }) => {
  await page.goto('/');
  const toc = page.getByRole('navigation', { name: 'Contents' });
  const ids = await toc
    .getByRole('link')
    .evaluateAll((as) => as.map((a) => a.getAttribute('href')));
  expect(ids).toEqual(['#career', '#projects', '#research', '#honors', '#writing', '#contact']);
  for (const id of ids) await expect(page.locator(id!)).toHaveCount(1);
});

test('career timeline: current role first, all four roles and both degrees', async ({ page }) => {
  await page.goto('/');
  const items = page.locator('.tl > li');
  await expect(items).toHaveCount(6);
  await expect(items.first()).toContainText('Think Lab, Penn State');
  await expect(items.first()).toHaveClass(/now/);
  for (const org of [
    'TrueFlag AI',
    'VMukti Solutions',
    'ISRO',
    'The Pennsylvania State University',
    'Indus University',
  ]) {
    await expect(page.locator('.tl')).toContainText(org);
  }
});

test('selected projects: six rows including the three featured, TULIP without a code link', async ({
  page,
}) => {
  await page.goto('/');
  const rows = page.locator('#projects ~ table tbody tr');
  await expect(rows).toHaveCount(6);
  for (const title of ['NHTSA Defect Signal Agent', 'TULIP monocular pipeline', 'TokenForge']) {
    await expect(rows.filter({ hasText: title })).toHaveCount(1);
  }
  await expect(rows.filter({ hasText: 'NHTSA' })).toContainText('In progress');
  const tulip = rows.filter({ hasText: 'TULIP' });
  await expect(tulip.getByRole('link', { name: 'Code' })).toHaveCount(0);
  await expect(tulip.getByRole('link', { name: /See the full pipeline/ })).toHaveAttribute(
    'href',
    '/research#monocular-3d-parkinsons-figure',
  );
  await expect(page.getByRole('link', { name: 'All 8 projects →' })).toHaveAttribute(
    'href',
    '/projects',
  );
});

test('publications: four entries with Het in bold and no preliminary results', async ({ page }) => {
  await page.goto('/');
  const pubs = page.locator('.pubs > li');
  await expect(pubs).toHaveCount(4);
  await expect(pubs.locator('strong', { hasText: 'H. Patel' })).toHaveCount(4);
  await expect(page.locator('.pubs')).not.toContainText(/50%|31%/);
});

test('latest writing shows 3 posts with dates', async ({ page }) => {
  await page.goto('/');
  const section = page.getByRole('region', { name: 'Writing' });
  await expect(section.locator('ul.b > li')).toHaveCount(3);
  await expect(section.locator('time[datetime]')).toHaveCount(3);
});

test.describe('on a small phone', () => {
  test.use({ viewport: { width: 375, height: 667 } });
  test('résumé link is above the fold and nothing scrolls sideways', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('link', { name: /résumé/i }).first()).toBeInViewport();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('the whole article is static content', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.tl > li')).toHaveCount(6);
    await expect(page.locator('.pubs > li')).toHaveCount(4);
    // The copy button needs JS, so it stays hidden; the email link is still there.
    await expect(page.locator('.infobox button.copy')).toBeHidden();
  });
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('nothing animates', async ({ page }) => {
    await page.goto('/');
    const moving = await page.evaluate(
      () =>
        [...document.querySelectorAll('*')].filter((el) => {
          const s = getComputedStyle(el);
          return s.animationName !== 'none' || parseFloat(s.transitionDuration) > 0;
        }).length,
    );
    expect(moving).toBe(0);
  });
});
