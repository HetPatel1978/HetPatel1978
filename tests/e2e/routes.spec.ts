import { expect, test } from '@playwright/test';
import { expectNoA11yViolations } from './helpers';
import { containsPhone } from '../../src/lib/phone';

const ROUTES = ['/', '/about', '/experience', '/projects', '/research', '/writing', '/contact'];

test('every route is 200, has one h1, a unique title and no phone number', async ({ page }) => {
  const titles = new Set<string>();
  for (const route of ROUTES) {
    const res = await page.goto(route);
    expect(res?.status(), route).toBe(200);
    await expect(page.locator('h1'), route).toHaveCount(1);
    const title = await page.title();
    expect(titles.has(title), `duplicate title ${title}`).toBe(false);
    titles.add(title);
    expect(await page.locator('meta[name="description"]').getAttribute('content')).toBeTruthy();
    expect(containsPhone(await page.content()), `phone on ${route}`).toBe(false);
  }
});

test('routes are served without a trailing-slash redirect', async ({ request }) => {
  for (const route of ROUTES.slice(1)) {
    const res = await request.get(route, { maxRedirects: 0 });
    expect(res.status(), route).toBe(200);
  }
});

for (const route of ['/about', '/experience', '/research', '/contact']) {
  for (const scheme of ['dark', 'light'] as const) {
    test(`no axe violations on ${route} (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(route);
      await expectNoA11yViolations(page);
    });
  }
}
