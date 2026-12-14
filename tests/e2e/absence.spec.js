// Absence mode (absence.active in me.yml), as a specification:
// with true, the banner shows and nobody can book or call;
// with false, all of that is gone and the booking and phone links work.
// Each case builds its own throwaway copy of the site (tests/site-variant.js).
const { test, expect } = require('@playwright/test');
const { FileSystemConfigLoader, HtmlValidate } = require('html-validate');
const { readArticles, readData } = require('../helpers');
const { buildSiteVariant } = require('../site-variant');

const absence = readData('me').absence;
const pages = ['/', ...readArticles().map((article) => article.permalink)];

for (const active of [true, false]) {
  test.describe(`absence.active: ${active}`, () => {
    // One build per case: its tests run one after the other, on the same copy
    test.describe.configure({ mode: 'serial' });

    let site;

    test.beforeAll(async ({}, testInfo) => {
      testInfo.setTimeout(120_000);
      site = await buildSiteVariant({ 'me.yml': { 'absence.active': active } });
    });

    test.afterAll(() => site?.close());

    // The HTML differs between both cases: each one is validated (.htmlvalidate.json)
    test('the HTML of every page is valid', async ({ request }, testInfo) => {
      test.skip(testInfo.project.name !== 'desktop-chromium', 'Checked once, on desktop Chromium');

      const validator = new HtmlValidate(new FileSystemConfigLoader());

      for (const url of pages) {
        const html = await (await request.get(site.url + url)).text();
        const report = await validator.validateString(html, url);
        const errors = report.results.flatMap((result) => result.messages.map((message) => `${message.line}: ${message.message} (${message.ruleId})`));

        expect(errors, url).toEqual([]);
      }
    });

    if (active) {
      for (const url of pages) {
        test(`${url}: no way to book or call`, async ({ page }) => {
          await page.goto(site.url + url);

          await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
          await expect(page.locator('.booking-cta')).toHaveCount(0);

          const disabled = page.locator('.absence-disabled button');

          expect(await disabled.count()).toBeGreaterThan(0);
          for (const button of await disabled.all()) {
            await expect(button).toBeDisabled();
          }
        });
      }

      test('the home page shows the absence banner', async ({ page }) => {
        await page.goto(site.url);

        await expect(page.locator('.absence-banner')).toBeVisible();
        await expect(page.locator('.absence-banner')).toContainText(absence.message);
      });

      test('a disabled button explains why in a tooltip', async ({ page, isMobile }) => {
        await page.goto(site.url);

        const button = page.locator('.home-hero .absence-disabled').first();

        // No hover on touch screens: the tooltip opens on tap (tooltips.js)
        if (isMobile) {
          await button.tap();
        } else {
          await button.hover();
        }

        await expect(page.locator('.tooltip')).toBeVisible();
        await expect(page.locator('.tooltip')).toHaveText(absence.tooltip);
      });
    } else {
      for (const url of pages) {
        test(`${url}: no banner, booking and phone links work`, async ({ page }) => {
          await page.goto(site.url + url);

          await expect(page.locator('.absence-banner')).toHaveCount(0);
          await expect(page.locator('.absence-disabled')).toHaveCount(0);
          await expect(page.locator('.tooltip, [data-bs-toggle="tooltip"]')).toHaveCount(0);

          const phoneLinks = page.locator('a[href^="tel:"]');

          expect(await phoneLinks.count()).toBeGreaterThan(0);
          for (const link of await phoneLinks.all()) {
            await expect(link).toHaveAttribute('href', /^tel:\+33\d{9}$/);
          }
        });
      }

      test('the booking button of the home page scrolls to the booking section', async ({ page }) => {
        await page.goto(site.url);
        await page.locator('.home-hero .booking-btn').first().click();

        await expect(page).toHaveURL(/#reservation$/);
        await expect(page.locator('#reservation')).toBeInViewport();
      });
    }
  });
}
