// Navigation from the article pages: links to the articles page, the advice list and the home page,
// in the header from lg; between md and lg, in a small menu opened by three dots; below md, in the panel
// opened by the burger icon.
const { test, expect } = require('@playwright/test');
const { LG, MD, SM, readArticles } = require('../helpers');

const pages = readArticles().map((article) => article.permalink);

function isLarge(page) {
  return page.viewportSize().width >= LG;
}

function isMedium(page) {
  const width = page.viewportSize().width;

  return width >= MD && width < LG;
}

// Site links for the screen size: in the header from lg, in the menu of the three dots between md and lg,
// in the panel below md (opened first)
async function siteLinks(page) {
  const menuButton = page.locator('.editorial-header-menu-btn');

  if (isLarge(page)) {
    await expect(menuButton).toBeHidden();
    await expect(page.locator('.editorial-header-more')).toBeHidden();
    return page.locator('.editorial-header-nav > a');
  }
  if (isMedium(page)) {
    await expect(menuButton).toBeHidden();
    await page.locator('.editorial-header-more-btn').click();
    return page.locator('.editorial-header-more .dropdown-item');
  }

  await expect(page.locator('.editorial-header-nav')).toBeHidden();
  await menuButton.click();
  await expect(page.locator('.article-toc-offcanvas')).toHaveClass(/show/);
  await expect(menuButton).toHaveAttribute('aria-expanded', 'true');
  return page.locator('.article-menu-links a');
}

for (const url of pages) {
  test(`${url}: links to the articles page, the advice list and the home page`, async ({ page }) => {
    await page.goto(url);

    const links = await siteLinks(page);

    await expect(links).toHaveText(['Articles', 'Conseils', 'Accueil']);
    for (const [index, href] of ['/articles/', '/conseils/', '/'].entries()) {
      await expect(links.nth(index)).toHaveAttribute('href', href);
    }
  });
}

test('below md, the panel of an article has the style of the burger menu of the home page', async ({ page }) => {
  await page.goto(pages[0]);
  test.skip(page.viewportSize().width >= MD, 'Below md');

  await page.locator('.editorial-header-menu-btn').click();
  const panel = page.locator('.article-toc-offcanvas');
  await expect(panel).toHaveClass(/show/);
  // No visible title: a heading per section, aligned on the left with the links
  await expect(panel.locator('.offcanvas-title')).toHaveCSS('position', 'absolute');
  const headings = panel.locator('.article-menu-heading');
  const hasToc = (await panel.locator('.article-toc-menu-list').count()) > 0;
  await expect(headings).toHaveText(hasToc ? ['Dans cet article', 'Sur le site'] : ['Sur le site']);
  const left = Math.round((await panel.locator('.article-menu-links a').first().boundingBox()).x);
  for (const heading of await headings.all()) {
    expect(Math.round((await heading.boundingBox()).x)).toBe(left);
  }
});

test('the articles page has no burger menu, and its header links to the advice list and to the home page from sm', async ({ page }) => {
  await page.goto('/articles/');

  await expect(page.locator('.editorial-header-menu-btn')).toHaveCount(0);
  await expect(page.locator('.article-toc-offcanvas')).toHaveCount(0);
  await expect(page.locator('.editorial-header-nav a')).toHaveText(['Conseils', 'Accueil']);
  await expect(page.locator('.editorial-header-nav')).toBeVisible({ visible: page.viewportSize().width >= SM });
});

for (const [href, target] of [['/articles/', /\/articles\/$/], ['/conseils/', /\/conseils\/$/], ['/', /\/$/]]) {
  test(`from an article, the link to ${href} opens its page`, async ({ page }) => {
    await page.goto(pages[0]);

    const links = await siteLinks(page);
    await links.and(page.locator(`[href="${href}"]`)).click();
    await expect(page).toHaveURL(target);
  });
}
