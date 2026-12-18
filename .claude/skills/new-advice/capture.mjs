// Captures the patient model of an advice page, to check its movement before showing it to Benjamin.
// Usage: node .claude/skills/new-advice/capture.mjs <permalink> [output folder]
// Needs the test site, built by `npm run test:build`. Serves it on port 4100, then saves in the output folder:
// - frames.png: one image of the model per second over one loop (at least 8, for a short loop), with the word under it;
// - page-desktop.png and page-mobile.png: the whole page, on a large screen and on a phone.
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { chromium, devices } from '@playwright/test';

const [permalink, outputArg] = process.argv.slice(2);

if (!permalink) {
  console.error('Usage: node .claude/skills/new-advice/capture.mjs <permalink> [output folder]');
  process.exit(1);
}

const output = outputArg || mkdtempSync(path.join(tmpdir(), 'advice-'));
const url = `http://localhost:4100${permalink}`;
const server = spawn('npx', ['serve', '-l', '4100', '_site-test'], { stdio: 'ignore' });

mkdirSync(output, { recursive: true });
// Stops everything if the page never shows the model
setTimeout(() => {
  console.error('Timeout: the patient model was not drawn');
  server.kill();
  process.exit(1);
}, 120000);

try {
  await new Promise((resolve) => setTimeout(resolve, 2000));

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } });

  await page.goto(url);

  const model = page.locator('.patient-model[data-state="ready"]');

  await model.waitFor({ timeout: 20000 });

  const duration = Number(JSON.parse(await page.locator('.patient-model-exercise').textContent()).duration) || 8;
  const frames = [];

  const count = Math.max(8, Math.ceil(duration));
  const start = Date.now();

  for (let index = 0; index < count; index++) {
    const file = `frame-${index}.png`;
    const time = (index * duration) / count;

    await page.waitForTimeout(Math.max(0, start + time * 1000 - Date.now()));
    await model.locator('.patient-model-card').screenshot({ path: path.join(output, file) });
    frames.push(`<figure><img src="${file}"><figcaption>${Number(time.toFixed(2))} s</figcaption></figure>`);
  }
  await page.screenshot({ path: path.join(output, 'page-desktop.png'), fullPage: true });

  // All the frames on one board
  writeFileSync(path.join(output, 'frames.html'), `<!doctype html><meta charset="utf-8">
    <style>body{margin:0;padding:12px;background:#FAF9F6;display:grid;grid-template-columns:repeat(4,1fr);gap:8px;font:14px system-ui}
    figure{margin:0}img{width:100%}</style>${frames.join('')}`);

  const board = await browser.newPage({ viewport: { width: 1400, height: 700 } });

  await board.goto(`file://${path.join(output, 'frames.html')}`);
  await board.screenshot({ path: path.join(output, 'frames.png'), fullPage: true });

  const mobile = await browser.newPage(devices['Pixel 7']);

  await mobile.goto(url);
  await mobile.locator('.patient-model[data-state="ready"]').waitFor({ timeout: 20000 });
  await mobile.screenshot({ path: path.join(output, 'page-mobile.png'), fullPage: true });
  await browser.close();
  console.log(`Captures in ${output}: frames.png, page-desktop.png, page-mobile.png`);
} finally {
  server.kill();
}
process.exit(0);
