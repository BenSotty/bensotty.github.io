// Advice pages (docs/conseils/, layout editorial.html with editorial_type: advice): the header of the articles with "Conseils" instead of
// "Articles", the same site links but no table of contents, and the title that moves up into the header on scroll.
const { test, expect } = require('@playwright/test');
const { MD, readAdvice, readExercise } = require('../helpers');

// Site links for the screen size: in the header from md, never behind three dots;
// in the panel of the burger icon below md (opened first)
async function siteLinks(page) {
  await expect(page.locator('.editorial-header-more')).toHaveCount(0);
  if (page.viewportSize().width >= MD) {
    await expect(page.locator('.editorial-header-menu-btn')).toBeHidden();
    return page.locator('.editorial-header-nav > a');
  }
  await expect(page.locator('.editorial-header-nav')).toBeHidden();
  await page.locator('.editorial-header-menu-btn').click();
  await expect(page.locator('.article-toc-offcanvas')).toHaveClass(/show/);
  return page.locator('.article-menu-links a');
}

for (const advice of readAdvice()) {
  test(`${advice.permalink}: the header says "Conseils" and has the site links of an article, without table of contents`, async ({ page }) => {
    await page.goto(advice.permalink);

    const label = page.locator('.editorial-header-section');

    await expect(label).toHaveText('Conseils');
    await expect(label).toHaveAttribute('href', '/conseils/');
    await expect(page.locator('.editorial-header-brand')).toHaveAttribute('href', '/');
    await expect(page.locator('.editorial-header-toc-btn')).toHaveCount(0);
    await expect(page.locator('.article-toc')).toHaveCount(0);
    await expect(page.locator('.article-toc-menu-list')).toHaveCount(0);

    const links = await siteLinks(page);

    await expect(links).toHaveText(['Articles', 'Conseils', 'Accueil']);
    for (const [index, href] of ['/articles/', '/conseils/', '/'].entries()) {
      await expect(links.nth(index)).toHaveAttribute('href', href);
    }
    if (page.viewportSize().width < MD) {
      await expect(page.locator('.article-toc-offcanvas .article-menu-heading')).toHaveText(['Sur le site']);
    }
  });

  test(`${advice.permalink}: the title moves up into the header on scroll`, async ({ page }) => {
    await page.goto(advice.permalink);

    const header = page.locator('.editorial-header');

    await expect(page.locator('.editorial h1')).toHaveText(advice.title);
    await expect(header).not.toHaveClass(/show-title/);
    // Scrolled by script: the mouse wheel does not exist in mobile WebKit
    await page.evaluate(() => window.scrollTo(0, 500));
    await expect(header).toHaveClass(/show-title/);
    await expect(page.locator('.editorial-header-title')).toHaveText(advice.title);
  });
}

// Patient models (patient-model.html), shown by the pages that set exercise in their front matter:
// one with an exercise plays it in a loop, one without stays still.
// The reader cannot move them: a drag does not turn a still model.
for (const advice of readAdvice().filter((page) => page.exercise)) {
  test(`${advice.permalink}: the patient models are drawn, and only move with an exercise`, async ({ page, browserName }) => {
    // On the CI machine, Firefox finds no GL driver to create a WebGL context ("Exhausted GL driver options"),
    // where Chromium draws in software: the model is checked there by Chromium and WebKit, and by Firefox locally
    test.skip(!!process.env.CI && browserName === 'firefox', 'No WebGL for Firefox on the CI machine');
    // Waits for up to a whole loop for each word of the caption, while other tests draw in 3D too
    test.setTimeout(60000);

    // Errors and warnings of the console (three.js, the browser), shown if a model is not drawn
    const consoleMessages = [];

    page.on('console', (message) => {
      if (['error', 'warning'].includes(message.type())) {
        consoleMessages.push(`${message.type()}: ${message.text()}`);
      }
    });
    page.on('pageerror', (error) => consoleMessages.push(`page error: ${error.message}`));
    await page.goto(advice.permalink);

    for (const model of await page.locator('.patient-model').all()) {
      const canvas = model.locator('canvas');

      try {
        await expect(model).toHaveAttribute('data-state', 'ready');
      } catch (error) {
        throw new Error(`${error.message}\n\nConsole:\n${consoleMessages.join('\n') || '(empty)'}`);
      }
      await model.scrollIntoViewIfNeeded();
      await expect(canvas).toBeVisible();

      const before = await canvas.screenshot();

      const key = await model.getAttribute('data-exercise');

      if (key) {
        await page.waitForTimeout(1500);
        expect(await canvas.screenshot()).not.toEqual(before);

        const { caption, duration, title } = readExercise(key);

        if (title) {
          await expect(model.locator('figcaption')).toHaveText(title);
        }

        // The caption shows each of its words in turn, during the loop

        if (caption) {
          for (const word of [caption.forward, caption.backward]) {
            await expect(model.locator('.patient-model-caption')).toHaveText(word, { timeout: duration * 1000 + 2000 });
          }
        }
        continue;
      }

      // A drag on the model, as if to turn it
      const box = await canvas.boundingBox();

      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width * 0.8, box.y + box.height / 2, { steps: 5 });
      await page.mouse.up();
      await page.waitForTimeout(500);
      expect(await canvas.screenshot()).toEqual(before);
    }
  });
}
