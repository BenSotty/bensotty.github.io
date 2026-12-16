// Header menu of the home page: each link scrolls to its section and becomes active.
// Below md, the links are in the burger menu, which closes before the page scrolls.
const { test, expect } = require('@playwright/test');
const { readArticles, readData, readHomeSections, isMobileLayout } = require('../helpers');

const sections = readHomeSections();

// The top of the section is right under the fixed header (CSS scroll-padding-top)
async function expectSectionUnderHeader(page, id) {
  await expect.poll(async () => {
    const headerBottom = await page.locator('header').evaluate((header) => header.getBoundingClientRect().bottom);
    const sectionTop = await page.locator(`#${id}`).evaluate((section) => section.getBoundingClientRect().top);
    const atBottom = await page.evaluate(() =>
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4);

    // At the bottom of the page, a short last section cannot reach the header
    return atBottom ? 'ok' : Math.round(Math.abs(sectionTop - headerBottom)) <= 4 ? 'ok' : `${sectionTop} vs ${headerBottom}`;
  }, { message: `section #${id} under the header` }).toBe('ok');
}

for (const section of sections) {
  test(`the menu link "${section.title}" scrolls to its section`, async ({ page }) => {
    await page.goto('/');

    const link = page.locator(`#header-navbar-${section.id}`);

    if (isMobileLayout(page)) {
      await page.locator('.navbar-toggler').click();
      await expect(page.locator('#offcanvasNavbar')).toHaveClass(/show/);
      await link.click();
      await expect(page.locator('#offcanvasNavbar')).not.toHaveClass(/show/);
    } else {
      await link.click();
    }

    await expect(page).toHaveURL(new RegExp(`#${section.id}$`));
    await expectSectionUnderHeader(page, section.id);
    await expect(link).toHaveClass(/active/);
    await expect(page.locator('#offcanvasNavbar .nav-link.active')).toHaveCount(1);
  });
}

test('the burger menu opens and closes', async ({ page }) => {
  await page.goto('/');
  test.skip(!isMobileLayout(page), 'Burger menu only below md');

  const menu = page.locator('#offcanvasNavbar');

  await page.locator('.navbar-toggler').click();
  await expect(menu).toHaveClass(/show/);
  await expect(menu).toBeVisible();
  await menu.locator('.btn-close').click();
  await expect(menu).not.toHaveClass(/show/);
  await expect(menu).toBeHidden();
});

const menuArticles = readData('articles');

test('every article is listed in the "Articles" block of the menu', ({}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chromium', 'Checked once, on desktop Chromium');

  const menuUrls = menuArticles.map((article) => article.url);

  for (const article of readArticles()) {
    expect(menuUrls, `${article.file} is missing from docs/_data/articles.yml`).toContain(article.permalink);
  }
});

test('the "Articles" menu opens and closes', async ({ page }) => {
  await page.goto('/');
  test.skip(isMobileLayout(page), '"Articles" menu from md, the burger menu has its own block');

  const toggle = page.locator('.nav-articles-toggle');
  const menu = page.locator('.nav-articles-dropdown .dropdown-menu');

  await expect(menu).toBeHidden();
  await toggle.click();
  await expect(menu).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});

for (const article of menuArticles) {
  test(`the link "${article.nav_title}" of the "Articles" menu opens the article`, async ({ page }) => {
    await page.goto('/');
    test.skip(isMobileLayout(page), '"Articles" menu from md, the burger menu has its own block');

    await page.locator('.nav-articles-toggle').click();
    await page.locator('.nav-article-dropdown-link', { hasText: article.nav_title }).click();
    await expect(page).toHaveURL(new RegExp(`${article.url}$`));
    await expect(page.locator('h1')).toBeVisible();
  });

  test(`the "Articles" link "${article.nav_title}" of the mobile menu opens the article`, async ({ page }) => {
    await page.goto('/');
    test.skip(!isMobileLayout(page), 'Articles block only below md');

    await page.locator('.navbar-toggler').click();
    await page.locator('.nav-article-link', { hasText: article.nav_title }).click();
    await expect(page).toHaveURL(new RegExp(`${article.url}$`));
    await expect(page.locator('h1')).toBeVisible();
  });
}
