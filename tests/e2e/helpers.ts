import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

/** Fails the test on any WCAG 2.2 A/AA violation, listing them readably. */
export async function expectNoA11yViolations(page: Page) {
  await settleReveals(page);
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  const summary = violations.map(
    (v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
  );
  expect(summary).toEqual([]);
}

export const DARK_BG = 'rgb(16, 20, 24)';
export const LIGHT_BG = 'rgb(255, 255, 255)';

export async function bodyBg(page: Page) {
  return page.evaluate(() => getComputedStyle(document.body).backgroundColor);
}

export function isMobile(page: Page) {
  // Below 900px the left menu folds into the Menu disclosure (Base.astro, Header.astro).
  return (page.viewportSize()?.width ?? 1280) < 900;
}

/**
 * Scroll reveals fade content in; axe would measure contrast mid-fade. Scroll through the page
 * so every reveal runs, then wait for running CSS transitions (not the demo loops) to end.
 */
export async function settleReveals(page: Page) {
  await page.evaluate(async () => {
    const step = Math.round(innerHeight * 0.6);
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 30));
    }
    scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 50));
    await Promise.all(
      document
        .getAnimations()
        .filter((a) => a instanceof CSSTransition)
        .map((a) => a.finished.catch(() => undefined)),
    );
  });
}
