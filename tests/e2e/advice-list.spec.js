// Page that lists the advice pages (/conseils/): one card per advice page of advices.yml, in its order, with the capture of its
// patient model in its first pose, its title and a link, but no summary.
const { test, expect } = require('@playwright/test');
const { existsSync } = require('node:fs');
const path = require('node:path');
const { LG, ROOT, SM, isMobileLayout, readAdvice, readData } = require('../helpers');

const allAdvice = readAdvice();
const listedUrls = readData('advices').map((item) => item.url);
const advicePages = listedUrls.map((url) => allAdvice.find((advice) => advice.permalink === url));

test('advices.yml lists every advice page of docs/conseils/, and only them', () => {
  for (const advice of allAdvice) {
    expect(listedUrls, `${advice.file} is missing from docs/_data/advices.yml`).toContain(advice.permalink);
  }
  for (const [index, url] of listedUrls.entries()) {
    expect(advicePages[index], `${url}, in docs/_data/advices.yml, is not a page of docs/conseils/`).toBeDefined();
  }
  expect(new Set(listedUrls).size, 'a page is listed twice in docs/_data/advices.yml').toBe(listedUrls.length);
});

test('the advice list shows a card for every advice page of advices.yml, in its order', async ({ page }) => {
  await page.goto('/conseils/');

  const cards = page.locator('.editorial-card');

  await expect(cards).toHaveCount(advicePages.length);

  for (const [index, advice] of advicePages.entries()) {
    const card = cards.nth(index);

    await expect(card.locator('.editorial-card-link')).toHaveText(advice.title);
    await expect(card.locator('.editorial-card-link')).toHaveAttribute('href', advice.permalink);
    await expect(card.locator('.editorial-card-more')).toHaveText('Voir le conseil');
    await expect(card.locator('.editorial-card-intro')).toHaveCount(0);

    if (advice.exercise) {
      // The capture of the model, made by .claude/skills/new-advice/card-image.mjs
      const image = `/assets/images/conseils/${advice.permalink.split('/').pop()}.webp`;

      expect(existsSync(path.join(ROOT, 'docs', image)), `${advice.file}: run card-image.mjs to capture ${image}`).toBe(true);
      await expect(card.locator('.editorial-card-img')).toHaveAttribute('src', image);
      await expect.poll(() => card.locator('.editorial-card-img').evaluate((img) => img.complete && img.naturalWidth)).toBeGreaterThan(0);
    }
  }
});

test('the advice list says "Conseils" in the header and links to the articles page and to the home page from sm', async ({ page }) => {
  await page.goto('/conseils/');

  await expect(page.locator('h1')).toHaveText('Conseils');
  await expect(page.locator('.editorial-header-section')).toHaveText('Conseils');
  await expect(page.locator('.editorial-header-menu-btn')).toHaveCount(0);
  await expect(page.locator('.editorial-header-nav a')).toHaveText(['Articles', 'Accueil']);
  await expect(page.locator('.editorial-header-nav')).toBeVisible({ visible: page.viewportSize().width >= SM });
  await expect(page.locator('.article-list-method')).toHaveCount(0);
});

test('a click anywhere on an advice card opens its page', async ({ page }) => {
  await page.goto('/conseils/');
  // On the picture, away from the title: the link covers the whole card
  await page.locator('.editorial-card').first().click({ position: { x: 20, y: 20 } });
  await expect(page).toHaveURL(new RegExp(`${advicePages[0].permalink}$`));
  await expect(page.locator('h1')).toHaveText(advicePages[0].title);
});

test('the "Conseils" link of the menus of the home page leads to the advice list', async ({ page }) => {
  await page.goto('/');
  test.skip(page.viewportSize().width >= LG, 'From lg, the "Articles" menu lists the articles only');

  if (isMobileLayout(page)) {
    await page.locator('.navbar-toggler').click();
    await page.locator('.nav-editorial .nav-advices-all').click();
  } else {
    await page.locator('.nav-articles-toggle').click();
    await page.locator('.nav-editorial-advices').click();
  }
  await expect(page).toHaveURL(/\/conseils\/$/);
  await expect(page.locator('.editorial-card').first()).toBeVisible();
});

test('below sm, the three dots of the header of the advice list lead to the articles page and to the home page', async ({ page }) => {
  await page.goto('/conseils/');

  const button = page.locator('.editorial-header-more-btn');
  if (page.viewportSize().width >= SM) {
    await expect(button).toBeHidden();
    return;
  }

  await button.click();
  await expect(page.locator('.editorial-header-more .dropdown-item')).toHaveText(['Articles', 'Accueil']);
  await page.locator('.editorial-header-more-articles').click();
  await expect(page).toHaveURL(/\/articles\/$/);

  await page.goto('/conseils/');
  await button.click();
  await page.locator('.editorial-header-more-home').click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('#offcanvasNavbar')).toBeAttached();
});
