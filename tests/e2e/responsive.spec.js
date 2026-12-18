// Layout by screen size (Bootstrap breakpoints md = 768px and lg = 992px).
const { test, expect } = require('@playwright/test');
const { LG, MD, SM, XL, readAdvice, readArticles, readData, readHomeSections } = require('../helpers');

test('the header shows the right menu for the screen size', async ({ page }) => {
  await page.goto('/');

  const width = page.viewportSize().width;
  const toggler = page.locator('.navbar-toggler');
  const firstLink = page.locator('#offcanvasNavbar .nav-link').first();

  if (width < MD) {
    await expect(toggler).toBeVisible();
    await expect(firstLink).toBeHidden();
    await expect(page.locator('.nav-editorial')).toBeHidden();

    await toggler.click();
    await expect(firstLink).toBeVisible();
    // Two sections: the sections of the page, then only a link to the articles page and one to the advice list
    await expect(page.locator('#offcanvasNavbar .nav-menu-heading')).toHaveText(['Sur cette page', 'À lire aussi']);
    await expect(page.locator('.nav-editorial .nav-link')).toHaveText(['Articles', 'Conseils']);
    await expect(page.locator('.nav-editorial')).toBeVisible();
    // Everything is aligned on the left
    const left = (await firstLink.boundingBox()).x;
    for (const element of await page.locator('#offcanvasNavbar .nav-menu-heading, .nav-editorial .nav-link').all()) {
      expect(Math.round((await element.boundingBox()).x)).toBe(Math.round(left));
    }
  } else {
    await expect(toggler).toBeHidden();
    await expect(firstLink).toBeVisible();
    // The headings and the links to the articles page and to the advice list are only for the mobile menu
    await expect(page.locator('.nav-editorial')).toBeHidden();
    await expect(page.locator('#offcanvasNavbar .nav-menu-heading').first()).toBeHidden();
  }
});

test('the footer always lists the articles and the advice pages, and shows the booking button', async ({ page }) => {
  await page.goto('/');

  const width = page.viewportSize().width;
  const articles = page.locator('footer .footer-articles li a');

  await expect(articles).toHaveText(readData('articles').map((article) => article.nav_title));
  for (const article of await articles.all()) {
    await expect(article).toBeVisible();
  }
  const advice = page.locator('footer .footer-advices li a');
  const adviceTitles = Object.fromEntries(readAdvice().map((page) => [page.permalink, page.title]));
  await expect(advice).toHaveText(readData('advices').map((item) => adviceTitles[item.url]));
  for (const link of await advice.all()) {
    await expect(link).toBeVisible();
  }
  // The booking button sits at the bottom of the first column, under the social links
  const booking = page.locator('footer .footer-booking');
  await expect(booking).toBeVisible();
  const socialBox = await page.locator('footer .bi-google').boundingBox();
  const bookingBox = await booking.boundingBox();
  expect(bookingBox.y).toBeGreaterThan(socialBox.y + socialBox.height);

  // Below sm, the articles come under the booking button; from sm, they have their own column
  const articlesBox = await page.locator('footer .footer-articles').boundingBox();
  if (width < SM) {
    expect(articlesBox.y).toBeGreaterThan(bookingBox.y + bookingBox.height);
  } else {
    expect(articlesBox.x).toBeGreaterThanOrEqual(bookingBox.x + bookingBox.width);
  }

  // Below lg, the advice pages come under the articles; from lg, on their right
  const adviceBox = await page.locator('footer .footer-advices').boundingBox();
  if (width < LG) {
    expect(adviceBox.y).toBeGreaterThan(articlesBox.y + articlesBox.height);
  } else {
    expect(adviceBox.x).toBeGreaterThanOrEqual(articlesBox.x + articlesBox.width);
  }
});

test('the "Articles" menu and the short labels follow the screen size', async ({ page }) => {
  await page.goto('/');

  const width = page.viewportSize().width;
  const toggle = page.locator('.nav-articles-toggle');
  const dots = toggle.locator('.bi-three-dots-vertical');
  const text = toggle.getByText('Articles');

  if (width < MD) {
    // In the burger menu, the articles have their own block
    await expect(page.locator('.nav-articles-dropdown')).toBeHidden();
    return;
  }

  // Below lg: three dots, from lg: "Articles" and a chevron
  await expect(dots).toBeVisible({ visible: width < LG });
  await expect(text).toBeVisible({ visible: width >= LG });

  // Below lg, the menu only links to the articles page and to the advice list; from lg, it lists the articles
  await toggle.click();
  await expect(page.locator('.nav-dropdown-editorial')).toBeVisible({ visible: width < LG });
  await expect(page.locator('.nav-dropdown-articles')).toBeVisible({ visible: width >= LG });
  if (width < LG) {
    await expect(page.locator('.nav-dropdown-editorial .nav-articles-title')).toHaveText('À lire aussi');
    await expect(page.locator('.nav-dropdown-editorial .dropdown-item')).toHaveText(['Articles', 'Conseils']);
  }
  await page.keyboard.press('Escape');

  // Sections with a short title show it below xl, so the menu fits on one line
  for (const section of readHomeSections().filter((item) => item.short_title)) {
    const label = width < XL ? section.short_title : section.title;

    await expect(page.locator(`#header-navbar-${section.id}`)).toHaveText(label, { useInnerText: true });
  }

  const menu = page.locator('#offcanvasNavbar');
  const menuBox = await menu.locator('.navbar-nav').first().boundingBox();
  const sectionLink = await menu.locator('.nav-link').first().boundingBox();

  // The menu fits on one line
  expect(menuBox.height).toBeLessThan(sectionLink.height * 1.5);
});

test('the hero text is on the left on large screens, centered below', async ({ page }) => {
  await page.goto('/');

  const width = page.viewportSize().width;
  const box = await page.locator('.home-hero h1').boundingBox();
  const center = box.x + box.width / 2;

  if (width >= LG) {
    expect(center).toBeLessThan(width / 2);
  } else {
    expect(Math.abs(center - width / 2)).toBeLessThan(width * 0.05);
  }
});

for (const url of ['/', ...[...readArticles(), ...readAdvice()].map((item) => item.permalink)]) {
  test(`${url}: nothing overflows the screen sideways`, async ({ page }) => {
    await page.goto(url);

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

    expect(overflow).toBeLessThanOrEqual(0);
  });
}
