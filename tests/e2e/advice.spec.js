// Advice pages (docs/conseils/, layout editorial.html with editorial_type: advice): the header of the articles with "Conseils" instead of
// "Articles", only a link to the home page, and the title that moves up into the header on scroll.
const { test, expect } = require('@playwright/test');
const { LG, readAdvice } = require('../helpers');

for (const advice of readAdvice()) {
  test(`${advice.permalink}: the header says "Conseils" and only links to the home page`, async ({ page }) => {
    await page.goto(advice.permalink);

    const label = page.locator('.editorial-header-section');

    await expect(label).toHaveText('Conseils');
    await expect(label).not.toHaveAttribute('href');
    await expect(page.locator('.editorial-header-menu-btn')).toHaveCount(0);
    await expect(page.locator('.article-toc-offcanvas')).toHaveCount(0);
    await expect(page.locator('.editorial-header-nav a')).toHaveText(['Accueil']);
    await expect(page.locator('.editorial-header-nav a')).toHaveAttribute('href', '/');
    await expect(page.locator('.editorial-header-nav')).toBeVisible({ visible: page.viewportSize().width >= LG });
    await expect(page.locator('.editorial-header-brand')).toHaveAttribute('href', '/');
  });

  test(`${advice.permalink}: the title moves up into the header on scroll`, async ({ page }) => {
    await page.goto(advice.permalink);

    const header = page.locator('.editorial-header');

    await expect(page.locator('.editorial h1')).toHaveText(advice.title);
    await expect(header).not.toHaveClass(/show-title/);
    // Scrolled by script: the mouse wheel does not exist in mobile WebKit
    await page.evaluate(() => window.scrollTo(0, 500));
    await expect(header).toHaveClass(/show-title/);
    await expect(page.locator('.editorial-header-title')).toHaveText(advice.title);
  });
}
