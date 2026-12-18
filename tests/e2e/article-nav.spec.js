// Navigation from the article pages: in the header from lg, links to every article and to the home page;
// below lg, in the panel opened by the burger icon, links to the articles page, the advice list and the home page.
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
  test(`${url}: links to every article and to the home page, and below lg to the advice list`, async ({ page }) => {
    await page.goto(url);

    const links = await siteLinks(page);

    if (isLarge(page)) {
      await expect(links).toHaveText(['Tous les articles', 'Accueil']);
    } else {
      await expect(links).toHaveText(['Articles', 'Conseils', 'Accueil']);
    }
    await expect(links.and(page.locator('[href="/articles/"]'))).toBeVisible();
    await expect(links.and(page.locator('[href="/"]'))).toBeVisible();
  });
}

test('below lg, the panel of an article has the style of the burger menu of the home page', async ({ page }) => {
  await page.goto(pages[0]);
  test.skip(isLarge(page), 'Below lg');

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
    test.skip(href === '/conseils/' && isLarge(page), 'From lg, the header of an article does not link to the advice list');
    await links.and(page.locator(`[href="${href}"]`)).click();
    await expect(page).toHaveURL(target);
  });
}
