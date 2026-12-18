// Captures the picture of the card of an advice page, on the advice list (/conseils/): the patient model in its
// first pose (the pose of the first step, the starting position of the exercise; the only pose of a still model).
// Usage: node .claude/skills/new-advice/card-image.mjs [permalink…]
// Without a permalink, captures every advice page that shows the model (exercise in its front matter).
// Needs the test site, built by `npm run test:build`. Serves it on port 4100, then saves
// docs/assets/images/conseils/<slug>.webp: 1260 × 740, the size of the pictures of the cards, transparent around the model.
// The model is drawn at 1.5 times its size (the largest pixel ratio of patient-model-scene.js), then cropped to the
// model and its shadow, and scaled down into the picture.
import { spawn } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

const WIDTH = 1260;
const HEIGHT = 740;
const OUTPUT = 'docs/assets/images/conseils';

// Permalinks of the advice pages that show the model
function advicePermalinks() {
  return readdirSync('docs/conseils')
    .filter((file) => file.endsWith('.md'))
    .map((file) => readFileSync(path.join('docs/conseils', file), 'utf8'))
    .filter((source) => /^exercise:/m.test(source))
    .map((source) => source.match(/^permalink:\s*(\S+)/m)[1]);
}

const permalinks = process.argv.length > 2 ? process.argv.slice(2) : advicePermalinks();
const server = spawn('npx', ['serve', '-l', '4100', '_site-test'], { stdio: 'ignore' });

// Stops everything if a page never shows the model
setTimeout(() => {
  console.error('Timeout: the patient model was not drawn');
  server.kill();
  process.exit(1);
}, 120000);

try {
  await new Promise((resolve) => setTimeout(resolve, 2000));

  const browser = await chromium.launch();

  for (const permalink of permalinks) {
    const page = await browser.newPage({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: 1.5 });

    // Before the scripts of the page: the time stands still, so the loop draws the model once, in its first pose
    // (the loop skips the frames that come less than 1/30 s after the last one). The styles apply before the model
    // is drawn: a later resize would clear the drawing without drawing it again.
    await page.addInitScript(({ width, height }) => {
      const frozen = 1e6;
      const requestFrame = window.requestAnimationFrame.bind(window);

      performance.now = () => frozen;
      window.requestAnimationFrame = (callback) => requestFrame(() => callback(frozen));
      // The model alone, at the size of the picture, on a transparent background: no card, no word under it
      document.addEventListener('DOMContentLoaded', () => {
        const style = document.createElement('style');

        style.textContent = `html, body { background: none !important; }
          body * { visibility: hidden; }
          .patient-model, .patient-model * { visibility: visible; }
          .patient-model { position: fixed; inset: 0 auto auto 0; z-index: 2000; width: ${width}px; max-width: none; margin: 0; }
          .patient-model-card { border: 0; background: none; }
          .patient-model-stage { aspect-ratio: auto; height: ${height}px; }
          .patient-model-caption, .patient-model-title { display: none; }`;
        document.head.append(style);
      });
    }, { width: WIDTH, height: HEIGHT });
    await page.goto(`http://localhost:4100${permalink}`);

    const model = page.locator('.patient-model');

    await page.locator('.patient-model[data-state="ready"]').waitFor({ timeout: 20000 });
    await page.waitForTimeout(500);

    const png = await model.locator('.patient-model-stage').screenshot({ omitBackground: true });
    // Cropped to the model and its shadow, centered in the picture with a margin, then converted to WebP by the
    // browser, which keeps the transparency
    const webp = await page.evaluate(
      async ({ data, width, height, margin }) => {
        const image = new Image();

        image.src = `data:image/png;base64,${data}`;
        await image.decode();

        const source = document.createElement('canvas');
        const sourceContext = source.getContext('2d');

        source.width = image.width;
        source.height = image.height;
        sourceContext.drawImage(image, 0, 0);

        const { data: pixels } = sourceContext.getImageData(0, 0, image.width, image.height);
        let [left, top, right, bottom] = [image.width, image.height, 0, 0];

        for (let y = 0; y < image.height; y++) {
          for (let x = 0; x < image.width; x++) {
            if (pixels[(y * image.width + x) * 4 + 3] > 8) {
              left = Math.min(left, x);
              top = Math.min(top, y);
              right = Math.max(right, x + 1);
              bottom = Math.max(bottom, y + 1);
            }
          }
        }

        const scale = Math.min((width - 2 * margin) / (right - left), (height - 2 * margin) / (bottom - top));
        const [drawnWidth, drawnHeight] = [(right - left) * scale, (bottom - top) * scale];
        const canvas = document.createElement('canvas');

        canvas.width = width;
        canvas.height = height;
        canvas
          .getContext('2d')
          .drawImage(source, left, top, right - left, bottom - top, (width - drawnWidth) / 2, (height - drawnHeight) / 2, drawnWidth, drawnHeight);
        return canvas.toDataURL('image/webp', 0.85).split(',')[1];
      },
      { data: png.toString('base64'), width: WIDTH, height: HEIGHT, margin: 30 },
    );
    const file = path.join(OUTPUT, `${permalink.split('/').pop()}.webp`);

    writeFileSync(file, Buffer.from(webp, 'base64'));
    console.log(`${permalink}: ${file}`);
    await page.close();
  }
  await browser.close();
} finally {
  server.kill();
}
process.exit(0);
