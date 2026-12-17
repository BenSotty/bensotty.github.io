// Table of contents of the articles ("Dans cet article", article-toc.js).
// Below lg: a box in the text, and the "⋮" button of the header opens the same links in a panel on the right.
// From lg: the box sits in a column on the left, which stays in view; from 1440px it comes close to the article.
const { test, expect } = require('@playwright/test');
const { LG, readArticles } = require('../helpers');

const withToc = readArticles().filter((article) => article.h2Count > 2);
const withoutToc = readArticles().filter((article) => article.h2Count <= 2);
// An article with open sections, and the FAQ, whose links also open the block of the question
const plainArticle = withToc.find((article) => article.articleType !== 'expandable-text-list');
const faq = withToc.find((article) => article.articleType === 'expandable-text-list');

function isLarge(page) {
  return page.viewportSize().width >= LG;
}

// The address ends with the anchor of the heading (decoded: headings with accents have encoded ids)
async function expectHash(page, id) {
  await expect.poll(() => page.evaluate(() => decodeURIComponent(window.location.hash))).toBe(`#${id}`);
}

// The heading is right under the fixed header (scroll-padding-top + scroll-margin-top),
// unless the page is at its very bottom
async function expectHeadingUnderHeader(page, id) {
  await expect.poll(async () => page.evaluate((headingId) => {
    const headerBottom = document.querySelector('.article-header').getBoundingClientRect().bottom;
    const top = document.getElementById(headingId).getBoundingClientRect().top;
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;

    return atBottom || (top >= headerBottom - 2 && top <= headerBottom + 40) ? 'ok' : `${top} vs ${headerBottom}`;
  }, id), { message: `#${id} under the header` }).toBe('ok');
}

for (const article of withToc) {
  test(`article ${article.file}: the table of contents follows the screen size`, async ({ page }) => {
    await page.goto(article.permalink);

    const button = page.locator('.article-header-toc-btn');
    const inText = page.locator('.article-content .article-toc');
    const inSidebar = page.locator('.article-toc-sidebar .article-toc');

    if (isLarge(page)) {
      await expect(button).toBeHidden();
      await expect(inSidebar).toBeVisible();
      await expect(inText).toHaveCount(0);
    } else {
      await expect(button).toBeVisible();
      await expect(inText).toBeVisible();
      await expect(inSidebar).toHaveCount(0);
    }
  });
}

for (const article of withoutToc) {
  test(`article ${article.file}: no table of contents, no "⋮" button, no left column`, async ({ page }) => {
    await page.goto(article.permalink);

    await expect(page.locator('.article-toc')).toHaveCount(0);
    await expect(page.locator('.article-header-toc-btn')).toHaveCount(0);
    await expect(page.locator('.article-toc-sidebar')).toHaveCount(0);
  });
}

test('below lg, the "⋮" button opens the table of contents from anywhere, and closes it', async ({ page }) => {
  await page.goto(plainArticle.permalink);
  test.skip(isLarge(page), 'Header button only below lg');

  const panel = page.locator('.article-toc-offcanvas');
  const headings = page.locator('.article-content h2');

  // Far down the page: the button is in the fixed header
  await headings.last().scrollIntoViewIfNeeded();
  await page.locator('.article-header-toc-btn').click();
  await expect(panel).toHaveClass(/show/);
  await expect(panel).toBeVisible();
  await expect(panel.locator('.article-toc-menu-list a')).toHaveText((await headings.allInnerTexts()).map((text) => text.trim()));

  await panel.locator('.btn-close').click();
  await expect(panel).not.toHaveClass(/show/);
  await expect(panel).toBeHidden();
});

for (const article of [plainArticle, faq]) {
  test(`article ${article.file}: a link of the "⋮" panel closes it, then goes to its section`, async ({ page }) => {
    await page.goto(article.permalink);
    test.skip(isLarge(page), 'Header button only below lg');

    const panel = page.locator('.article-toc-offcanvas');

    await page.locator('.article-header-toc-btn').click();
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
  test(`article ${article.file}: from lg, a link of the left column goes to its section`, async ({ page }) => {
    await page.goto(article.permalink);
    test.skip(!isLarge(page), 'Left column only from lg');

    const link = page.locator('.article-toc-sidebar .article-toc-list a').nth(1);
    const id = (await link.getAttribute('href')).slice(1);

    await link.click();
    await expectHash(page, id);
    await expectHeadingUnderHeader(page, id);
    if (article === faq) {
      await expect(page.locator('.expandable-text', { has: page.locator(`[id="${id}"]`) })).toHaveClass(/is-open/);
    }
    await expect(link).toHaveClass(/active/);
    await expect(link).toHaveAttribute('aria-current', 'location');
    await expect(page.locator('.article-toc-sidebar a.active')).toHaveCount(1);
  });
}

test('from lg, the left column stays in view under the header while reading', async ({ page }) => {
  await page.goto(plainArticle.permalink);
  test.skip(!isLarge(page), 'Left column only from lg');

  const sidebar = page.locator('.article-toc-sidebar');
  const headings = page.locator('.article-content h2');

  await headings.nth(Math.floor((await headings.count()) / 2)).scrollIntoViewIfNeeded();
  await expect(sidebar).toBeInViewport();

  const headerBottom = await page.locator('.article-header').evaluate((header) => header.getBoundingClientRect().bottom);
  const sidebarTop = await sidebar.evaluate((element) => element.getBoundingClientRect().top);

  expect(Math.abs(sidebarTop - headerBottom)).toBeLessThanOrEqual(2);
  // The link of the section being read is in bold
  await expect(page.locator('.article-toc-sidebar a.active')).toHaveCount(1);
});

test('the left column is along the left edge, and comes close to the article from 1440px', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chromium', 'Checked once, on desktop Chromium');

  const gapAt = async (width) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(plainArticle.permalink);

    return page.evaluate(() => {
      const sidebar = document.querySelector('.article-toc-sidebar').getBoundingClientRect();
      const article = document.querySelector('.article').getBoundingClientRect();

      return { left: sidebar.left, gap: article.left - sidebar.right };
    });
  };

  // Below 1440px: along the left edge, like the logo
  expect((await gapAt(1280)).left).toBeLessThanOrEqual(16);

  // From 1440px: the column and the article are centred together, close to each other
  const wide = await gapAt(1920);

  expect(wide.left).toBeGreaterThan(100);
  expect(wide.gap).toBeLessThanOrEqual(80);
});
