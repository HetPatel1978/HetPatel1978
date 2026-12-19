import { expect, test } from '@playwright/test';
import { LIGHT_BG, bodyBg, expectNoA11yViolations, isMobile } from './helpers';

const NAV = ['Home', 'About', 'Experience', 'Projects', 'Research', 'Writing', 'Contact'];

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  // Light only, on every device (Het, 2026-12-18): no dark theme and no theme toggle.
  test('stays light when the OS is in dark mode, with no theme toggle', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    expect(await bodyBg(page)).toBe(LIGHT_BG);
    await expect(page.locator('[data-theme-toggle]')).toHaveCount(0);
  });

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
    await expect(nav.getByRole('link', { name: 'Résumé' })).toHaveAttribute('href', '/resume.pdf');
    await expect(nav.getByRole('link', { name: 'Home', exact: true })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });
});

test.describe('with JavaScript', () => {
  test('stays light with JavaScript on and the OS in dark mode', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    expect(await bodyBg(page)).toBe(LIGHT_BG);
    await expect(page.locator('html')).not.toHaveAttribute('data-theme', /.+/);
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
