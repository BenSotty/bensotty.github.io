// Banner drawn at the top of the articles that set "banner" in their front matter (editorial-banner.html).
// Below lg: full width, right under the header. From lg: as wide as the text column.
const { test, expect } = require('@playwright/test');
const { LG, readArticles } = require('../helpers');

for (const article of readArticles().filter((article) => article.banner)) {
  test(`article ${article.file} shows its banner above the title`, async ({ page }) => {
    await page.goto(article.permalink);

    const banner = page.locator('.editorial-banner-paper');
    const image = banner.locator('img');

    await expect(image).toBeVisible();
    await expect(image).toHaveAttribute('alt', article.banner_alt);
    expect(await image.evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
    // The paper texture is loaded as the background of the banner
    expect(await banner.evaluate((element) => getComputedStyle(element).backgroundImage)).toMatch(/\.webp/);

    const bannerBox = await banner.boundingBox();
    const titleBox = await page.locator('h1').boundingBox();

    expect(bannerBox.y + bannerBox.height).toBeLessThanOrEqual(titleBox.y);

    const width = page.viewportSize().width;

    if (width < LG) {
      const headerBox = await page.locator('.editorial-header').boundingBox();

      expect(bannerBox.x).toBe(0);
      expect(bannerBox.width).toBe(width);
      expect(Math.abs(bannerBox.y - (headerBox.y + headerBox.height))).toBeLessThan(1);
    } else {
      // Same width as the text of the article
      const articleBox = await page.locator('.editorial-content').boundingBox();

      expect(Math.abs(bannerBox.x - articleBox.x)).toBeLessThan(1);
      expect(Math.abs(bannerBox.width - articleBox.width)).toBeLessThan(1);
    }
  });
}
