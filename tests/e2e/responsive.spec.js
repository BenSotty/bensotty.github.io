// Layout by screen size (Bootstrap breakpoints md = 768px and lg = 992px).
const { test, expect } = require('@playwright/test');
const { LG, MD, readArticles } = require('../helpers');

test('the header shows the right menu for the screen size', async ({ page }) => {
  await page.goto('/');

  const width = page.viewportSize().width;
  const toggler = page.locator('.navbar-toggler');
  const firstLink = page.locator('#offcanvasNavbar .nav-link').first();

  if (width < MD) {
    await expect(toggler).toBeVisible();
    await expect(firstLink).toBeHidden();
    await expect(page.locator('.nav-articles')).toBeHidden();

    await toggler.click();
    await expect(firstLink).toBeVisible();
    await expect(page.locator('.nav-articles')).toBeVisible();
  } else {
    await expect(toggler).toBeHidden();
    await expect(firstLink).toBeVisible();
    // The articles block is only for the mobile menu
    await expect(page.locator('.nav-articles')).toBeHidden();
  }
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

for (const url of ['/', ...readArticles().map((article) => article.permalink)]) {
  test(`${url}: nothing overflows the screen sideways`, async ({ page }) => {
    await page.goto(url);

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

    expect(overflow).toBeLessThanOrEqual(0);
  });
}
