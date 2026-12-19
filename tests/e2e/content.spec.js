// The Markdown and YAML content shows on the pages, without leftover Markdown syntax.
const { test, expect } = require('@playwright/test');
const { readdirSync, readFileSync } = require('node:fs');
const path = require('node:path');
const { ROOT, readArticles, readData } = require('../helpers');

// Markdown that should have been turned into HTML
const LEFTOVER_MARKDOWN = /\*\*|\{:|(^|\n)\s*#{1,6}\s?\S|\]\(/;

for (const article of readArticles()) {
  test(`article ${article.file} shows its title and all its sections`, async ({ page }) => {
    await page.goto(article.permalink);

    // The title may contain regular expression characters, such as « ? »
    await expect(page).toHaveTitle(new RegExp(`^${article.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`));
    await expect(page.locator('h1')).toHaveText(article.title);
    await expect(page.locator('.editorial-content h2')).toHaveCount(article.h2Count);
    expect(await page.locator('meta[name="description"]').getAttribute('content')).toBe(article.description);

    const text = await page.locator('.editorial-content').innerText();

    expect(text).not.toMatch(LEFTOVER_MARKDOWN);
  });
}

for (const article of readArticles().filter((article) => !article.articleType)) {
  test(`article ${article.file} shows every section open, without collapsible blocks`, async ({ page }) => {
    await page.goto(article.permalink);

    await expect(page.locator('.expandable-text, .expandable-toggle')).toHaveCount(0);
    for (const heading of await page.locator('.editorial-content h2').all()) {
      await expect(heading).toBeVisible();
      await expect(heading.locator('xpath=following-sibling::*[1]')).toBeVisible();
    }
  });
}

for (const article of readArticles().filter((article) => article.h2Count > 2)) {
  test(`article ${article.file} has a table of contents with a link to each section`, async ({ page }) => {
    await page.goto(article.permalink);

    const links = page.locator('.article-toc-list a');
    const headings = page.locator('.editorial-content h2');

    await expect(links).toHaveCount(article.h2Count);
    await expect(links).toHaveText((await headings.allInnerTexts()).map((text) => text.trim()));

    const last = links.last();
    const id = (await last.getAttribute('href')).slice(1);

    await last.click();
    await expect(page.locator(`[id="${id}"]`)).toBeInViewport();
  });
}

for (const article of readArticles()) {
  test(`article ${article.file}: each numbered call points to an entry of "Sources", and each entry is called`, async ({ page }) => {
    await page.goto(article.permalink);

    const calls = await page.locator('.editorial-content sup a[href^="#source-"]').evaluateAll((links) => links.map((link) => link.hash.slice(1)));
    const entries = await page.locator('.editorial-content li[id^="source-"]').evaluateAll((items) => items.map((item) => item.id));

    expect(new Set(calls)).toEqual(new Set(entries));
    // Numbered in the order of the list
    entries.forEach((id, index) => {
      expect(id).toBe(`source-${index + 1}`);
    });
  });
}

const articlesWithSources = readArticles()
  .filter((article) => readFileSync(path.join(ROOT, 'docs/articles', article.file), 'utf8').includes('class="article-sources"'));

for (const article of articlesWithSources) {
  test(`article ${article.file}: the sources are closed, and a numbered call opens them at its source`, async ({ page }) => {
    await page.goto(article.permalink);

    const sources = page.locator('details.article-sources');
    const call = page.locator('.editorial-content sup a[href^="#source-"]').last();
    const id = (await call.getAttribute('href')).slice(1);

    await expect(sources).not.toHaveAttribute('open');
    await expect(page.locator(`[id="${id}"]`)).toBeHidden();

    await call.click();
    await expect(sources).toHaveAttribute('open');
    await expect(page.locator(`[id="${id}"]`)).toBeInViewport();

    // Closed again, the same call opens it again (no hashchange this time)
    await sources.locator('summary').click();
    await expect(sources).not.toHaveAttribute('open');
    await call.scrollIntoViewIfNeeded();
    await call.click();
    await expect(sources).toHaveAttribute('open');
    await expect(page.locator(`[id="${id}"]`)).toBeInViewport();
  });
}

test('the home page shows every heading of its Markdown texts', async ({ page }) => {
  await page.goto('/');

  const textsDir = path.join(ROOT, 'docs/_includes/home/about-me/texts');
  const headings = readdirSync(textsDir)
    .flatMap((file) => [...readFileSync(path.join(textsDir, file), 'utf8').matchAll(/^## (.+)$/gm)])
    .map(([, heading]) => heading.trim());

  expect(headings.length).toBeGreaterThan(0);
  for (const heading of headings) {
    await expect(page.locator('.home-about-me h2', { hasText: heading })).toHaveCount(1);
  }

  expect(await page.locator('main').innerText()).not.toMatch(LEFTOVER_MARKDOWN);
});

test('the booking section shows one card per place of booking.yml', async ({ page }) => {
  await page.goto('/');

  const places = readData('booking');
  const titles = page.locator('#reservation .card-title');

  await expect(titles).toHaveText(places.map((place) => place.name));
  for (const place of places) {
    const card = page.locator('#reservation .card').filter({ has: page.getByRole('heading', { name: place.name, exact: true }) });

    await expect(card).toContainText(place.address);
    if (place.schedule) {
      await expect(card).toContainText(place.schedule);
    }
  }
});

test('the FAQ card lists the questions of faq.yml', async ({ page }) => {
  await page.goto('/');

  const faq = readData('faq');
  const links = page.locator('.faq-card-list a');

  await expect(links).toHaveText(faq.questions.map((question) => question.title));
  for (const [i, question] of faq.questions.entries()) {
    await expect(links.nth(i)).toHaveAttribute('href', `${faq.url}#${question.id}`);
  }
});

test('the reviews section shows the totals of reviews.yml', async ({ page }) => {
  await page.goto('/');

  const reviews = readData('reviews');

  await expect(page.locator('.home-hero-rating')).toContainText(`${reviews.total} avis Google`);
});

// Pages linked together: on the home page and in each article, a mention of the subject of another
// article (one of its link_terms in articles.yml) comes with a link to that article.
const linkedArticles = readData('articles');
const linkedPages = [
  { url: '/', content: 'main', excluded: '.reviews' },
  ...linkedArticles.map((article) => ({ url: article.url, content: '.editorial-content', excluded: '.article-sources' })),
];

for (const linkedPage of linkedPages) {
  test(`${linkedPage.url} links to the articles whose subject it mentions`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop-chromium', 'Checked once, on desktop Chromium');
    await page.goto(linkedPage.url);

    const { text, hrefs } = await page.locator(linkedPage.content).first().evaluate((content, excluded) => {
      const copy = content.cloneNode(true);

      for (const element of copy.querySelectorAll(excluded)) {
        element.remove();
      }

      return {
        text: copy.textContent.replace(/\s+/g, ' ').toLowerCase(),
        hrefs: [...copy.querySelectorAll('a[href]')].map((link) => link.getAttribute('href')),
      };
    }, linkedPage.excluded);

    for (const article of linkedArticles.filter((article) => article.url !== linkedPage.url)) {
      const mentioned = (article.link_terms || []).filter((term) => new RegExp(`(?<!\\p{L})${term}`, 'u').test(text));

      if (mentioned.length > 0) {
        expect(hrefs.some((href) => href.startsWith(article.url)), `mentions « ${mentioned.join(' », « ')} » without a link to ${article.url}`).toBe(true);
      }
    }
  });
}
