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

    await expect(page).toHaveTitle(new RegExp(`^${article.title}`));
    await expect(page.locator('h1')).toHaveText(article.title);
    await expect(page.locator('.article-content h2')).toHaveCount(article.h2Count);
    expect(await page.locator('meta[name="description"]').getAttribute('content')).toBe(article.description);

    const text = await page.locator('.article-content').innerText();

    expect(text).not.toMatch(LEFTOVER_MARKDOWN);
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
