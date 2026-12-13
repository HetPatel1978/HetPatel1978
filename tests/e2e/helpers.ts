import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

/** Fails the test on any WCAG 2.2 A/AA violation, listing them readably. */
export async function expectNoA11yViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  const summary = violations.map(
    (v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
  );
  expect(summary).toEqual([]);
}

export const DARK_BG = 'rgb(15, 17, 21)';
export const LIGHT_BG = 'rgb(247, 246, 242)';

export async function bodyBg(page: Page) {
  return page.evaluate(() => getComputedStyle(document.body).backgroundColor);
}

export function isMobile(page: Page) {
  return (page.viewportSize()?.width ?? 1280) <= 760;
}
