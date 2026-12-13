import { expect, test } from '@playwright/test';
import { DARK_BG, LIGHT_BG, bodyBg, expectNoA11yViolations, isMobile } from './helpers';

const NAV = ['home', 'about', 'experience', 'projects', 'research', 'writing', 'contact'];

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  for (const scheme of ['dark', 'light'] as const) {
    test(`theme follows OS ${scheme} setting and toggle is hidden`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto('/');
      expect(await bodyBg(page)).toBe(scheme === 'dark' ? DARK_BG : LIGHT_BG);
      await expect(page.locator('[data-theme-toggle]')).toBeHidden();
    });
  }

  test('primary navigation reaches every section', async ({ page }) => {
    await page.goto('/');
    if (isMobile(page)) {
      const menu = page.locator('details.nav-mobile');
      await menu.locator('summary').click();
      await expect(menu).toHaveAttribute('open', '');
    }
    const nav = page.getByRole('navigation', { name: 'Primary' });
    for (const label of NAV) {
      await expect(nav.getByRole('link', { name: label, exact: true })).toBeVisible();
    }
    await expect(nav.getByRole('link', { name: 'resume.pdf' })).toHaveAttribute(
      'href',
      '/resume.pdf',
    );
    await expect(nav.getByRole('link', { name: 'home', exact: true })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });
});

test.describe('with JavaScript', () => {
  test('theme toggle overrides the OS setting and persists across reloads', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    const toggle = page.locator('[data-theme-toggle]');
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveText('theme: auto');

    await toggle.click(); // → dark
    await toggle.click(); // → light
    await expect(toggle).toHaveText('theme: light');
    expect(await bodyBg(page)).toBe(LIGHT_BG);

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    expect(await bodyBg(page)).toBe(LIGHT_BG);
    await expect(toggle).toHaveText('theme: light');

    await toggle.click(); // → auto: back to the OS setting
    await expect(page.locator('html')).not.toHaveAttribute('data-theme', /.+/);
    expect(await bodyBg(page)).toBe(DARK_BG);
  });

  test('skip link is the first tab stop and moves focus to main', async ({ page, browserName }) => {
    test.skip(browserName === 'webkit', 'WebKit does not Tab to links by default');
    await page.goto('/');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press('Enter');
    await expect(page.locator('main')).toBeFocused();
  });
});

test('unknown URLs get the 404 page', async ({ page }) => {
  const res = await page.goto('/no-such-page');
  expect(res?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('404: page not found');
  await expect(page.getByRole('link', { name: 'Go to the home page' })).toHaveAttribute(
    'href',
    '/',
  );
});

for (const scheme of ['dark', 'light'] as const) {
  for (const path of ['/', '/no-such-page']) {
    test(`no axe violations on ${path} (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(path);
      await expectNoA11yViolations(page);
    });
  }
}

test('no axe violations with the mobile menu open', async ({ page }) => {
  test.skip(!isMobile(page), 'mobile only');
  await page.goto('/');
  await page.locator('details.nav-mobile summary').click();
  await expectNoA11yViolations(page);
});
