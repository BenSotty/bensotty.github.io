// "Lire plus" / "Réduire" blocks (expandable-text-list.js), on the home page and in articles.
const { test, expect } = require('@playwright/test');
const { readArticles, readData } = require('../helpers');

const pages = ['/', ...readArticles().filter((article) => article.articleType === 'expandable-text-list').map((article) => article.permalink)];

for (const url of pages) {
  test(`${url}: "Lire plus" opens and "Réduire" closes each block`, async ({ page }) => {
    await page.goto(url);

    const blocks = page.locator('.expandable-text');
    const count = await blocks.count();

    expect(count).toBeGreaterThan(0);

    for (let i = 0; i < count; i++) {
      const block = blocks.nth(i);
      const body = block.locator('.expandable-body');
      const more = block.locator('.expandable-more');

      await expect(block).not.toHaveClass(/is-open/);
      await expect(more).toHaveAttribute('aria-expanded', 'false');
      expect(await body.evaluate((element) => element.inert)).toBe(true);

      await more.scrollIntoViewIfNeeded();
      await more.click();
      await expect(block).toHaveClass(/is-open/);
      await expect(more).toHaveAttribute('aria-expanded', 'true');
      expect(await body.evaluate((element) => element.inert)).toBe(false);
      await expect(body).toBeVisible();

      await block.locator('.expandable-less').click();
      await expect(block).not.toHaveClass(/is-open/);
      await expect(more).toHaveAttribute('aria-expanded', 'false');
    }
  });
}

test('the heading of a block also opens it', async ({ page }) => {
  await page.goto('/');

  const block = page.locator('.expandable-text').first();

  await block.locator('.expandable-title').click();
  await expect(block).toHaveClass(/is-open/);
});

test('"Tout déplier" opens every block of the article, then closes them', async ({ page }) => {
  await page.goto(readData('faq').url);

  const toggleAll = page.locator('.article-toc-toggle-all');
  const blocks = page.locator('.expandable-text');

  await expect(toggleAll).toHaveText('Tout déplier');
  await toggleAll.click();
  expect(await blocks.count()).toBeGreaterThan(1);
  await expect(page.locator('.expandable-text:not(.is-open)')).toHaveCount(0);
  await expect(toggleAll).toHaveText('Tout replier');
  await toggleAll.click();
  await expect(page.locator('.expandable-text.is-open')).toHaveCount(0);
  await expect(toggleAll).toHaveText('Tout déplier');
});

test('a link to a question opens its block directly', async ({ page }) => {
  const faq = readData('faq');

  for (const question of faq.questions) {
    await page.goto(`${faq.url}#${question.id}`);

    const block = page.locator('.expandable-text', { has: page.locator(`#${question.id}`) });

    await expect(block).toHaveClass(/is-open/);
    await expect(page.locator(`#${question.id}`)).toBeInViewport();
  }
});

test('the table of contents opens the block it points to', async ({ page }) => {
  await page.goto(readData('faq').url);

  const link = page.locator('.article-toc-list a').last();
  const id = (await link.getAttribute('href')).slice(1);

  await link.click();
  await expect(page.locator('.expandable-text', { has: page.locator(`#${id}`) })).toHaveClass(/is-open/);
  await expect(page.locator(`#${id}`)).toBeInViewport();
});
