// Shared helpers of the tests: site data, articles, layout of the current device.
const { readdirSync, readFileSync } = require('node:fs');
const path = require('node:path');
const { parse } = require('yaml');

const ROOT = path.resolve(__dirname, '..');
const BUILD_DIR = path.join(ROOT, '_site-test');

// Bootstrap sm breakpoint: from here, the footer lists the articles
const SM = 576;
// Bootstrap md breakpoint: from here, the full navbar replaces the burger menu
const MD = 768;
// Bootstrap lg breakpoint: from here, the hero text is on the left
const LG = 992;

function readData(name) {
  return parse(readFileSync(path.join(ROOT, 'docs/_data', `${name}.yml`), 'utf8'));
}

// Articles of docs/articles/: front matter and number of "## " headings
function readArticles() {
  const dir = path.join(ROOT, 'docs/articles');

  return readdirSync(dir)
    .filter((file) => file.endsWith('.md'))
    .map((file) => {
      const source = readFileSync(path.join(dir, file), 'utf8');
      const [, frontMatter, body] = source.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);

      return { file, ...parse(frontMatter), h2Count: (body.match(/^##(?!#)/gm) || []).length };
    });
}

// Sections of the home page, from the front matter of docs/index.html
function readHomeSections() {
  const source = readFileSync(path.join(ROOT, 'docs/index.html'), 'utf8');

  return Object.values(parse(source.match(/^---\n([\s\S]*?)\n---/)[1]).sections);
}

function isMobileLayout(page) {
  return page.viewportSize().width < MD;
}

module.exports = { BUILD_DIR, LG, MD, ROOT, SM, readData, readArticles, readHomeSections, isMobileLayout };
