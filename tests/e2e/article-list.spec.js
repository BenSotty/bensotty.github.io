// Page that lists the articles (/articles/): one card per article of articles.yml, in the order of the menu.
const { test, expect } = require('@playwright/test');
const { LG, SM, isMobileLayout, readArticles, readData } = require('../helpers');

const articles = readArticles();
const listed = readData('articles').map((item) => articles.find((article) => article.permalink === item.url));

test('the articles page shows a card for every article, in the order of the menu', async ({ page }) => {
  await page.goto('/articles/');

  const cards = page.locator('.editorial-card');

  await expect(cards).toHaveCount(listed.length);

  for (const [index, article] of listed.entries()) {
    const card = cards.nth(index);

    await expect(card.locator('.editorial-card-link')).toHaveText(article.title);
    await expect(card.locator('.editorial-card-link')).toHaveAttribute('href', article.permalink);
    if (article.banner) {
      await expect(card.locator('.editorial-card-img')).toHaveAttribute('src', article.banner);
    }

    // The start of the first paragraph, as plain text: no Markdown or call to a source left
    const intro = await card.locator('.editorial-card-intro').innerText();

    expect(intro.length, `${article.file}: empty summary`).toBeGreaterThan(40);
    expect(intro, `${article.file}: Markdown left in the summary`).not.toMatch(/[[\]*#]|\]\(|\{:/);
  }
});

test('the title of the articles page stays out of the header on scroll', async ({ page }) => {
  await page.goto('/articles/');
  // Scrolled by script: the mouse wheel does not exist in mobile WebKit
  await page.evaluate(() => window.scrollTo(0, 1500));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(300);
  await expect(page.locator('.editorial-header')).not.toHaveClass(/show-title/);
  await expect(page.locator('.editorial-header-title')).toHaveText('');
});

test('a click anywhere on a card opens its article', async ({ page }) => {
  await page.goto('/articles/');

  const card = page.locator('.editorial-card').first();

  // On the paper of the drawing, away from the title: the link covers the whole card
  await card.click({ position: { x: 20, y: 20 } });
  await expect(page).toHaveURL(new RegExp(`${listed[0].permalink}$`));
  await expect(page.locator('h1')).toHaveText(listed[0].title);
});

test('the "Articles" label of the article header leads to the articles page', async ({ page }) => {
  await page.goto(listed[0].permalink);
  await page.locator('.editorial-header-section').click();
  await expect(page).toHaveURL(/\/articles\/$/);
  await expect(page.locator('h1')).toHaveText('Articles');
});

test('the menus of the home page lead to the articles page', async ({ page }) => {
  await page.goto('/');

  if (isMobileLayout(page)) {
    await page.locator('.navbar-toggler').click();
    await page.locator('.nav-editorial .nav-articles-all').click();
  } else {
    await page.locator('.nav-articles-toggle').click();
    // Below lg, the menu links to the articles page; from lg, it lists the articles, then "Tous les articles"
    const link = page.viewportSize().width < LG ? '.nav-editorial-articles' : '.nav-dropdown-articles .nav-articles-all';
    await page.locator(link).click();
  }

  await expect(page).toHaveURL(/\/articles\/$/);
  await expect(page.locator('.editorial-card').first()).toBeVisible();
});

test('below sm, the three dots of the header of the articles page lead to the advice list and to the home page', async ({ page }) => {
  await page.goto('/articles/');

  const button = page.locator('.editorial-header-more-btn');
  if (page.viewportSize().width >= SM) {
    await expect(button).toBeHidden();
    return;
  }

  await button.click();
  await expect(page.locator('.editorial-header-more .dropdown-item')).toHaveText(['Conseils', 'Accueil']);
  await page.locator('.editorial-header-more-advices').click();
  await expect(page).toHaveURL(/\/conseils\/$/);

  await page.goto('/articles/');
  await button.click();
  await page.locator('.editorial-header-more-home').click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('#offcanvasNavbar')).toBeAttached();
});
