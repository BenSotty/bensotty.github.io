// Every page loads: no JS error, no missing file, CSS and JS applied, images shown.
const { test, expect } = require('@playwright/test');
const { readArticles } = require('../helpers');

const pages = ['/', '/articles/', ...readArticles().map((article) => article.permalink)];

for (const url of pages) {
  test(`${url} loads without error`, async ({ page }) => {
    const errors = [];
    const failedFiles = [];

    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
    page.on('response', (response) => response.status() >= 400 && failedFiles.push(`${response.status()} ${response.url()}`));

    const response = await page.goto(url);

    expect(response.status()).toBe(200);
    // on-dom-ready.js removes this class: the JS bundle ran
    await expect(page.locator('body')).not.toHaveClass(/js-not-loaded/);
    // main.css is applied (Poppins is the site font)
    expect(await page.locator('body').evaluate((body) => getComputedStyle(body).fontFamily)).toMatch(/poppins/i);

    const brokenImages = await page.locator('img').evaluateAll((images) =>
      images.filter((img) => !img.complete || img.naturalWidth === 0).map((img) => img.src));

    expect(brokenImages).toEqual([]);
    expect(errors).toEqual([]);
    expect(failedFiles).toEqual([]);
  });
}

// Runs once: links do not depend on the browser
test('internal links and anchors lead somewhere', async ({ page, request }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chromium', 'Checked once, on desktop Chromium');

  const checked = new Map();

  for (const url of pages) {
    await page.goto(url);

    const hrefs = await page.locator('a[href]').evaluateAll((links) => links.map((link) => link.href));

    for (const href of hrefs) {
      const target = new URL(href);

      if (target.origin !== new URL(page.url()).origin || checked.has(href)) {
        continue;
      }
      checked.set(href, true);

      const response = await request.get(target.pathname);

      expect(response.status(), `${href} (from ${url})`).toBe(200);

      if (target.hash) {
        const id = decodeURIComponent(target.hash.slice(1));
        const html = await response.text();

        expect(html.includes(`id="${id}"`), `${href}: no element with id "${id}" (from ${url})`).toBe(true);
      }
    }
  }
});
