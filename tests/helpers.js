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

// Bootstrap xl breakpoint: from here, the sections of the home page menu show their full title
const XL = 1200;

function readData(name) {
  return parse(readFileSync(path.join(ROOT, 'docs/_data', `${name}.yml`), 'utf8'));
}

// Markdown pages of a folder of docs/: front matter and number of "## " headings
function readMarkdownPages(folder) {
  const dir = path.join(ROOT, 'docs', folder);

  return readdirSync(dir)
    .filter((file) => file.endsWith('.md'))
    .map((file) => {
      const source = readFileSync(path.join(dir, file), 'utf8');
      const [, frontMatter, body] = source.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);

      return { file, ...parse(frontMatter), h2Count: (body.match(/^##(?!#)/gm) || []).length };
    });
}

// Articles of docs/articles/
function readArticles() {
  return readMarkdownPages('articles');
}

// Advice pages of docs/conseils/, to share with a patient
function readAdvice() {
  return readMarkdownPages('conseils');
}

// Settings of an exercise of the patient model (docs/_data/exercises/<key>.json)
function readExercise(key) {
  return JSON.parse(readFileSync(path.join(ROOT, 'docs/_data/exercises', `${key}.json`), 'utf8'));
}

// Sections of the home page, from the front matter of docs/index.html
function readHomeSections() {
  const source = readFileSync(path.join(ROOT, 'docs/index.html'), 'utf8');

  return Object.values(parse(source.match(/^---\n([\s\S]*?)\n---/)[1]).sections);
}

function isMobileLayout(page) {
  return page.viewportSize().width < MD;
}

module.exports = { BUILD_DIR, LG, MD, ROOT, SM, XL, readData, readAdvice, readArticles, readExercise, readHomeSections, isMobileLayout };
