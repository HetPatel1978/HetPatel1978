import { expect, test } from '@playwright/test';

// Home: an academic-homepage layout (after rishichaitanya.com), written in first person with a
// year-by-year timeline (after karpathy.ai). Het, 2026-12-18.

test('profile column: portrait, name, Penn State and every way to reach Het', async ({ page }) => {
  await page.goto('/');
  const profile = page.getByRole('complementary', { name: 'Profile' });
  await expect(profile.getByRole('img', { name: 'Portrait of Het A Patel' })).toBeVisible();
  await expect(profile).toContainText('Het A Patel');
  await expect(profile).toContainText('M.S. in AI @ Penn State');
  for (const [name, href] of [
    ['Email', 'mailto:hetp2030@gmail.com'],
    ['Résumé (PDF)', '/resume.pdf'],
    ['LinkedIn', 'https://www.linkedin.com/in/hetpatel093'],
    ['GitHub', 'https://github.com/HetPatel1978'],
    ['Medium', 'https://medium.com/@hetp2030'],
  ]) {
    await expect(profile.getByRole('link', { name, exact: true })).toHaveAttribute('href', href);
  }
});

test('first-person bio with the open-to-work line, email and résumé', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Het A Patel');
  const bio = page.locator('.bio');
  await expect(bio).toContainText("Hi, I'm Het!");
  await expect(bio).toContainText('full-time AI/ML Engineer roles from January 2027');
  await expect(bio.getByRole('link', { name: 'hetp2030@gmail.com' })).toHaveAttribute(
    'href',
    'mailto:hetp2030@gmail.com',
  );
  await expect(bio.getByRole('link', { name: 'résumé (PDF)' })).toHaveAttribute(
    'href',
    '/resume.pdf',
  );
});

test('sections in order: News, Experience & Education, Projects, Publications, Honors, Writing', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 2 })).toHaveText([
    'News',
    'Experience & Education',
    'Projects',
    'Publications',
    'Honors & Awards',
    'Writing',
  ]);
});

test('timeline: current role first, then every role and both degrees', async ({ page }) => {
  await page.goto('/');
  const items = page.locator('.tl > li');
  await expect(items).toHaveCount(6);
  await expect(items.first()).toHaveClass(/now/);
  await expect(items.first()).toContainText("Penn State's Think Lab");
  for (const org of ['TrueFlag AI', 'VMukti Solutions', 'ISRO', 'Pennsylvania State', 'Indus']) {
    await expect(page.locator('.tl')).toContainText(org);
  }
});

test('projects: all 8, featured first, TULIP without a code link', async ({ page }) => {
  await page.goto('/');
  const items = page.getByRole('region', { name: 'Projects' }).locator('.entries > li');
  await expect(items).toHaveCount(8);
  await expect(items.locator('.e-title')).toContainText([
    'NHTSA Defect Signal Agent',
    'TULIP monocular pipeline',
    'TokenForge',
  ]);
  await expect(items.first()).toContainText('in progress');
  const tulip = items.filter({ hasText: 'TULIP' });
  await expect(tulip.getByRole('link', { name: '[Code]' })).toHaveCount(0);
  await expect(tulip.getByRole('link', { name: /See the full pipeline/ })).toHaveAttribute(
    'href',
    '/research#monocular-3d-parkinsons-figure',
  );
});

test('publications: four entries, Het in bold, details links, no preliminary results', async ({
  page,
}) => {
  await page.goto('/');
  const region = page.getByRole('region', { name: 'Publications' });
  const items = region.locator('.entries > li');
  await expect(items).toHaveCount(4);
  await expect(items.locator('strong', { hasText: 'H. Patel' })).toHaveCount(4);
  await expect(region.getByRole('link', { name: '[Details]' })).toHaveCount(4);
  await expect(region).not.toContainText(/50%|31%/);
});

test('latest writing shows 3 posts with dates', async ({ page }) => {
  await page.goto('/');
  const section = page.getByRole('region', { name: 'Writing' });
  await expect(section.locator('ul.news > li')).toHaveCount(3);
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
