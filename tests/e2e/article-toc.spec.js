// Table of contents of the articles ("Dans cet article", article-toc.js).
// A box in the text, and the same links at the top of a panel on the right, opened by
// "Dans cet article" and a chevron from md, by the burger icon of the header below md.
const { test, expect } = require('@playwright/test');
const { LG, MD, readArticles } = require('../helpers');

const withToc = readArticles().filter((article) => article.h2Count > 2);
const withoutToc = readArticles().filter((article) => article.h2Count <= 2);
// An article with open sections, and the FAQ, whose links also open the block of the question
const plainArticle = withToc.find((article) => article.articleType !== 'expandable-text-list');
const faq = withToc.find((article) => article.articleType === 'expandable-text-list');

function isLarge(page) {
  return page.viewportSize().width >= LG;
}

function hasTocButton(page) {
  return page.viewportSize().width >= MD;
}

// The button of the header that opens the panel for the screen size
function panelButton(page) {
  return page.locator(hasTocButton(page) ? '.editorial-header-toc-btn' : '.editorial-header-menu-btn');
}

// The address ends with the anchor of the heading (decoded: headings with accents have encoded ids)
async function expectHash(page, id) {
  await expect.poll(() => page.evaluate(() => decodeURIComponent(window.location.hash))).toBe(`#${id}`);
}

// The heading is right under the fixed header (scroll-padding-top + scroll-margin-top),
// unless the page is at its very bottom
async function expectHeadingUnderHeader(page, id) {
  await expect.poll(async () => page.evaluate((headingId) => {
    const headerBottom = document.querySelector('.editorial-header').getBoundingClientRect().bottom;
    const top = document.getElementById(headingId).getBoundingClientRect().top;
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;

    return atBottom || (top >= headerBottom - 2 && top <= headerBottom + 40) ? 'ok' : `${top} vs ${headerBottom}`;
  }, id), { message: `#${id} under the header` }).toBe('ok');
}

for (const article of withToc) {
  test(`article ${article.file}: a box in the text, and the header button follows the screen size`, async ({ page }) => {
    await page.goto(article.permalink);

    const tocButton = page.locator('.editorial-header-toc-btn');
    const menuButton = page.locator('.editorial-header-menu-btn');

    await expect(page.locator('.editorial-content .article-toc')).toBeVisible();
    if (hasTocButton(page)) {
      await expect(tocButton).toBeVisible();
      await expect(tocButton).toHaveText('Dans cet article');
      await expect(tocButton.locator('.bi-chevron-down')).toBeVisible();
      await expect(menuButton).toBeHidden();
    } else {
      await expect(menuButton.locator('svg')).toBeVisible();
      await expect(menuButton).toHaveAccessibleName('Menu');
      await expect(tocButton).toBeHidden();
    }
  });
}

for (const article of withoutToc) {
  test(`article ${article.file}: no table of contents, in the text or in the panel`, async ({ page }) => {
    await page.goto(article.permalink);

    await expect(page.locator('.article-toc')).toHaveCount(0);
    await expect(page.locator('.editorial-header-toc-btn')).toHaveCount(0);
    await expect(page.locator('.article-toc-menu-list')).toHaveCount(0);
  });
}

test('the header button opens the table of contents from anywhere, and closes it', async ({ page }) => {
  await page.goto(plainArticle.permalink);

  const button = panelButton(page);
  const panel = page.locator('.article-toc-offcanvas');
  const headings = page.locator('.editorial-content h2');

  // Far down the page: the button is in the fixed header
  await headings.last().scrollIntoViewIfNeeded();
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await button.click();
  await expect(panel).toHaveClass(/show/);
  await expect(panel).toBeVisible();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await expect(panel.locator('.article-toc-menu-list a')).toHaveText((await headings.allInnerTexts()).map((text) => text.trim()));

  await panel.locator('.btn-close').click();
  await expect(panel).not.toHaveClass(/show/);
  await expect(panel).toBeHidden();
  await expect(button).toHaveAttribute('aria-expanded', 'false');
});

for (const article of [plainArticle, faq]) {
  test(`article ${article.file}: a link of the header panel closes it, then goes to its section`, async ({ page }) => {
    await page.goto(article.permalink);

    const panel = page.locator('.article-toc-offcanvas');

    await panelButton(page).click();
    await expect(panel).toHaveClass(/show/);

    const link = panel.locator('.article-toc-menu-list a').nth(1);
    const id = (await link.getAttribute('href')).slice(1);

    await link.click();
    await expect(panel).not.toHaveClass(/show/);
    await expectHash(page, id);
    await expectHeadingUnderHeader(page, id);
    if (article === faq) {
      await expect(page.locator('.expandable-text', { has: page.locator(`[id="${id}"]`) })).toHaveClass(/is-open/);
    }
    await expect(link).toHaveClass(/active/);
  });
}

for (const article of [plainArticle, faq]) {
  test(`article ${article.file}: a link of the box goes to its section`, async ({ page }) => {
    await page.goto(article.permalink);

    const link = page.locator('.editorial-content .article-toc-list a').nth(1);
    const id = (await link.getAttribute('href')).slice(1);

    await link.click();
    await expectHash(page, id);
    await expectHeadingUnderHeader(page, id);
    if (article === faq) {
      await expect(page.locator('.expandable-text', { has: page.locator(`[id="${id}"]`) })).toHaveClass(/is-open/);
    }
    await expect(link).toHaveClass(/active/);
    await expect(link).toHaveAttribute('aria-current', 'location');
    await expect(page.locator('.article-toc-list a.active')).toHaveCount(1);
  });
}

test('from lg, the article keeps its centred column, with no table of contents on the left', async ({ page }) => {
  await page.goto(plainArticle.permalink);
  test.skip(!isLarge(page), 'Checked from lg');

  const box = await page.locator('.editorial').boundingBox();
  // Width without the scroll bar
  const width = await page.evaluate(() => document.documentElement.clientWidth);

  expect(Math.abs(box.x + box.width / 2 - width / 2)).toBeLessThanOrEqual(2);
  await expect(page.locator('.article-toc-sidebar')).toHaveCount(0);
});
