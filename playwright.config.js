// Automatic tests of the site (Playwright). Run `npm test`, see CLAUDE.md > Tests.
// The site is built first by tests/build.mjs, from the real data, then served on port 4100.
// Tests of a data setting (absence mode) build their own copies (tests/site-variant.js).
const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['github']] : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:4100',
    // No smooth scroll: positions can be checked right after a click
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop-chromium', use: { ...devices['Desktop Chrome'] } },
    {
      name: 'desktop-firefox',
      use: {
        ...devices['Desktop Firefox'],
        // The CI machine has no graphics card: Chromium draws WebGL (the patient model) in software,
        // Firefox only when asked to
        launchOptions: { firefoxUserPrefs: { 'webgl.force-enabled': true } },
      },
    },
    { name: 'desktop-webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'mobile-pixel', use: { ...devices['Pixel 7'] } },
    { name: 'mobile-iphone', use: { ...devices['iPhone 14'] } },
    { name: 'tablet-ipad', use: { ...devices['iPad (gen 11)'] } },
  ],
  webServer: {
    command: 'npx serve _site-test -l 4100 --no-request-logging',
    url: 'http://localhost:4100',
    reuseExistingServer: !process.env.CI,
  },
});
