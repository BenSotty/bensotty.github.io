// The sitemap lists exactly the pages of the built site, and old URLs still redirect.
const { test, expect } = require('@playwright/test');
const { readdirSync, readFileSync, statSync } = require('node:fs');
const path = require('node:path');
const { BUILD_DIR } = require('../helpers');

// Built HTML files, with the URL GitHub Pages serves them at
function builtPages() {
  const pages = [];

  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const file = path.join(dir, name);

      if (statSync(file).isDirectory()) {
        if (name !== 'dist') walk(file);
      } else if (name.endsWith('.html')) {
        const url = '/' + path.relative(BUILD_DIR, file).replace(/index\.html$/, '').replace(/\.html$/, '');
        const isRedirect = readFileSync(file, 'utf8').includes('http-equiv="refresh"');

        pages.push({ url, isRedirect, html: readFileSync(file, 'utf8') });
      }
    }
  };

  walk(BUILD_DIR);
  return pages;
}

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chromium', 'Checked once, on desktop Chromium');
});

test('the sitemap lists every page, and only them', async ({ request, baseURL }) => {
  const response = await request.get('/sitemap.xml');

  expect(response.status()).toBe(200);

  const xml = await response.text();

  expect(xml).toMatch(/^<\?xml version="1\.0" encoding="UTF-8"\?>\s*<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  expect(xml.trim()).toMatch(/<\/urlset>$/);

  const listed = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, loc]) => loc.replace(baseURL, '')).sort();
  const expected = builtPages().filter((page) => !page.isRedirect).map((page) => page.url).sort();

  expect(listed).toEqual(expected);
});

test('robots.txt points to the sitemap', async ({ request, baseURL }) => {
  const robots = await (await request.get('/robots.txt')).text();

  expect(robots).toContain(`Sitemap: ${baseURL}/sitemap.xml`);
});

test('old URLs redirect to the new ones, anchor included', async ({ page }) => {
  const redirects = builtPages().filter((built) => built.isRedirect);

  for (const redirect of redirects) {
    const target = redirect.html.match(/url=([^"]+)"/)[1];

    await page.goto(`${redirect.url}#test-anchor`);
    await expect(page).toHaveURL(new RegExp(`${target}#test-anchor$`));
  }
});
