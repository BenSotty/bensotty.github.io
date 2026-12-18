// Navigation from the article pages: links to every article and to the home page, in the header from lg,
// in the panel opened by the burger icon below lg. The articles page only links to the home page.
const { test, expect } = require('@playwright/test');
const { LG, SM, readArticles } = require('../helpers');

const pages = readArticles().map((article) => article.permalink);

function isLarge(page) {
  return page.viewportSize().width >= LG;
}

// Site links for the screen size: in the header from lg, in the panel below lg (opened first)
async function siteLinks(page) {
  if (isLarge(page)) {
    await expect(page.locator('.editorial-header-menu-btn')).toBeHidden();
    return page.locator('.editorial-header-nav a');
  }

  await expect(page.locator('.editorial-header-nav')).toBeHidden();
  await page.locator('.editorial-header-menu-btn').click();
  await expect(page.locator('.article-toc-offcanvas')).toHaveClass(/show/);
  await expect(page.locator('.editorial-header-menu-btn')).toHaveAttribute('aria-expanded', 'true');
  return page.locator('.article-menu-links a');
}

for (const url of pages) {
  test(`${url}: links to every article and to the home page`, async ({ page }) => {
    await page.goto(url);

    const links = await siteLinks(page);
    const allArticles = links.filter({ hasText: 'Tous les articles' });
    const home = links.filter({ hasText: 'Accueil' });

    await expect(allArticles).toBeVisible();
    await expect(allArticles).toHaveAttribute('href', '/articles/');
    await expect(home).toBeVisible();
    await expect(home).toHaveAttribute('href', '/');
  });
}

test('the articles page has no burger menu, and its header links to the advice list and to the home page from sm', async ({ page }) => {
  await page.goto('/articles/');

  await expect(page.locator('.editorial-header-menu-btn')).toHaveCount(0);
  await expect(page.locator('.article-toc-offcanvas')).toHaveCount(0);
  await expect(page.locator('.editorial-header-nav a')).toHaveText(['Conseils', 'Accueil']);
  await expect(page.locator('.editorial-header-nav')).toBeVisible({ visible: page.viewportSize().width >= SM });
});

for (const [label, target] of [['Tous les articles', /\/articles\/$/], ['Accueil', /\/$/]]) {
  test(`from an article, "${label}" opens its page`, async ({ page }) => {
    await page.goto(pages[0]);
    await (await siteLinks(page)).filter({ hasText: label }).click();
    await expect(page).toHaveURL(target);
  });
}
