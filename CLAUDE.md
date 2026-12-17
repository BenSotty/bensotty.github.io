# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Professional website of an osteopath (benjamin-sotty.fr). All site content is in French.

## Commands

Development needs two processes running side by side:

```
npm run watch            # webpack: compile SCSS + JS into _site/dist/ on change
bundle exec jekyll serve # build and serve the site (Jekyll 4.4, source = ./docs)
```

`jekyll serve` does not reload `_config.yml`: after changing it, tell the user to restart `jekyll serve`, or the dev site keeps the old settings (for example pages without their default layout, so without styles).

Production assets: `npm run build`. Lint: `npm run lint` (JS, SCSS and HTML, about 8 s because it builds the test site for the HTML check).

Tests: `npm test` runs every test on 6 browser and device profiles, in about 2 minutes. `npm run test:quick` runs on desktop Chromium and Pixel 7 only, in about 30 seconds. See the Tests section.
- Do not run the tests after each small change: they run, and failures get fixed, at commit time (pre-commit hook).
- When a check is useful, run only the spec files linked to the files changed, for example `npx playwright test advice responsive`, never the whole suite.
- Run the whole suite (`npm test`, `npm run test:quick` or `npx playwright test`) only when the user asks for it.

Deployment goes through the GitHub Actions workflow "Deploy Jekyll site to Pages" (`.github/workflows/deploy.yml`). It is triggered manually only, because the trigger on push is commented out. Its `build` job runs `jekyll build`, then `npm run build`, and uploads `_site/`. At the same time, it calls the "Lint and test" workflow (`.github/workflows/tests.yml`). The `deploy` job waits for both, so if the lint or a test fails, nothing is deployed.

## Architecture

**Two build tools write into the same `_site/` folder.** Jekyll renders HTML from `docs/` (set by `source: ./docs` in the root `_config.yml`). Webpack bundles `docs/assets/js/app.js` and the SCSS it imports into `_site/dist/` (`app-min.js` and `main.css`), and `docs/_includes/head.html` loads those two files. Because of `keep_files: ['dist']`, Jekyll does not delete the webpack output when it rebuilds. So, in CI, Jekyll must run before webpack, and in local development both processes must be running.

**Content is data-driven.** Business content is stored in YAML under `docs/_data/`. `me.yml` holds the contact details, `booking.yml` the consultation locations, prices and schedules, `reviews.yml` the Google reviews, including the totals shown on the page, and `articles.yml` the articles of the "Articles" block of the menu (every article must be listed there, a test checks it). Its `link_terms` name the subject of each article: in the other articles and on the home page, the first mention of one of them links to the article, and a test checks it too. To change these, edit the YAML, not the templates.

**Home page.** The front matter of `docs/index.html` declares `sections` (title and anchor id). `header.html` loops over `page.sections` to build the navbar, and `nav-bar-menu.js` puts in bold the link of the section being read. A section may set `short_title`, shown instead of `title` below `lg` so the menu fits on one line. From `md`, an "Articles" dropdown at the end of the navbar lists `articles.yml` (three dots below `lg`, "Articles" from `lg`); below `md`, the burger menu has its own "Articles" block. The footer (`footer.html`) also lists `articles.yml` from `sm`; between `sm` and `lg` this column takes the place of the booking button. The section partials live in `docs/_includes/home/`. Long texts are stored as Markdown includes (`home/about-me/texts/*.md`), captured, then passed to `section.html`.

**Layouts.** Articles and advice pages are both *editorial pages*: the files they share are named `editorial-*` (`editorial-header.html`, `editorial-banner.html`, `editorial-header.js`, `editorial.scss`, `_editorial-header.scss`, `_editorial-banner.scss`), while `article-*` files serve the articles only. So do their CSS classes (`.editorial`, `.editorial-content`, `.editorial-header-*`, `.editorial-banner-*`, `.editorial-cta-*`); `article-*` classes (`.article-toc-*`, `.article-menu-*`, `.article-sources`, `.article-card-*`) serve the articles only. `minimal.html` is used by the home page. `editorial.html` is used by the Markdown articles of `docs/articles/` and by the Markdown advice pages of `docs/conseils/` (`/conseils/…`), written to be shared with a patient. These pages set no `layout`: the `defaults` of the root `_config.yml` give every page of each folder `layout: editorial` and its `editorial_type` (`article` or `advice`); a page of these folders that sets its own layout (the articles page, a redirect) keeps it. Only an article gets the `og:type` `article` and the `Article` structured data (`head.html`, `structured-data.html`). An advice page has "Conseils" (plain text, not a link) instead of "Articles" in the header, and `is_advice`, set by `editorial.html`, keeps only the "Accueil" link of the header: no table of contents, no "Tous les articles", and no burger menu below `lg`, where the logo leads home. As in an article, the `h1` moves up into the header on scroll. `advice.spec.js` checks both, for every page of `docs/conseils/`. In `editorial.html`, the front-matter key `articleType` is added as a CSS class on the content column. Articles have no `articleType`: every section is open, with plain `h2` and paragraphs. The only exception is a FAQ built as one question per `h2` ("Vos questions avant de consulter"): with `articleType: expandable-text-list`, the JS turns each `h2` and the paragraphs after it into a collapsible block: the first paragraph stays visible, and blocks with fewer than 2 paragraphs are left unchanged. The header of the articles, of the articles page and of the advice pages (`editorial-header.html`) leads to the rest of the site. From `lg`, it shows "Dans cet article" | "Tous les articles" | "Accueil" on the right, separated like the menu of the home page. Below `lg`, the burger icon of the home page opens an offcanvas panel on the right (`.article-toc-offcanvas`), which ends with a block of links to every article and to the home page. Every article with more than 2 `h2` gets a "Dans cet article" table of contents: `editorial.html` counts the `h2` and sets `has_toc`, which adds the "Dans cet article" button of the header from `lg`, and `article-toc.js` fills the green box, which sits in the text before the first `h2` at every screen size, and puts a copy of its links at the top of the panel. A link of the panel closes it, then clicks the same link of the box. The panel has the style of the burger menu of the home page: grey links with a line between them, in bold on hover. The link of the section being read is in bold, in the box and in the panel. In a FAQ, `expandable-text-list.js` adds "Tout déplier" to it. Important claims carry numbered calls in superscript, `<sup>[1](#source-1)</sup>`, that point to the entries of the final `## Sources` list (`1. {: #source-1} …`). The calls are in the text color, without underline. The list sits in a `<details class="article-sources" markdown="1">`, closed under its intro sentence and a "Voir les sources" pill; `article-sources.js` opens it when a call is clicked. Tests check that calls and entries match, and that a call opens the list.

**Article banner.** An article that sets `banner` (path of an SVG drawing, cropped to 1260 × 740) and `banner_alt` in its front matter gets `_includes/editorial-banner.html` at the top of `<main>`. The drawing sits over the same paper texture for every article (`assets/images/articles/banner-paper.webp`, set in `_editorial-banner.scss`), blended with `mix-blend-mode: multiply` so the ink and the colour take on the grain. The drawings are line art with no background and no white fill: the only filled areas are watercolour washes on clothes, which may overflow their outline: always the green (`#8CCBC1`) on Benjamin's tunic, and, when wanted, a colour on the patient's clothes (in the pain article, an ochre T-shirt `#E8B47C` and blue-grey trousers `#A9B9CC`). Parts hidden behind an object are cut with an SVG `<mask>`, never covered with a white shape, so the paper shows everywhere. Below `lg` the banner is full width under the header; from `lg` it takes the width of the text column, with rounded corners.

**Articles page.** `docs/articles/index.html` (`/articles/`, layout `article-list.html`) shows one card per article of `articles.yml`, in the order of the menu (`_includes/article-card.html`): its banner over the paper texture, its title, and the first 30 words of its introduction (the paragraph right after its title), taken from its content in Liquid. The whole card is a link. The page has no `.editorial` wrapper, so its title does not move up into the header on scroll. Under the cards, a box explains how the articles are written. The "Articles" label of the article header leads to this page, and so does a "Tous les articles" link in the "Articles" dropdown, in the burger block and in the footer.

**JS.** This is vanilla ES modules bundled by webpack, with no framework. `app.js` imports only the Bootstrap plugins it uses (Collapse, Dropdown, Offcanvas, Tooltip). Any other Bootstrap plugin must be added to that import. `on-dom-ready.js` removes the `js-not-loaded` class from `body`, then runs each `init*` function from `components/`. Components find their elements through CSS classes (`.booking-btn`, `.booking-cta`, `.expandable-text-list`, …).

**Analytics.** `components/activity-tracker.js` wraps `umami.track`. The Umami script loads, and `window.activityTrackerEnabled` is true, only when `site.url` is `https://benjamin-sotty.fr`, which is the production build. Locally, `jekyll serve` replaces `site.url` with localhost, so events are only logged to the console. Interactions to track call `ActivityTracker.getInstance().trackEvent(name, data)`.

**SCSS.** `styles.scss` imports Bootstrap one part at a time. Unused parts stay commented out, so an unstyled Bootstrap component probably needs its import uncommented. Bootstrap variables are overridden in `variables.scss`, which is imported before Bootstrap's own variables. Styles for `sm` and up live in separate `*-sm.scss` files. Each file wraps its rules in its own `@include media-breakpoint-up(sm)`, because an `@import` nested in a rule is not allowed. Sass built-in functions are called through their modules (`@use "sass:map"`, `map.get`), not as globals.

**Lint.** Fix the code to satisfy a rule, even a purely stylistic one: never turn a rule off to silence it.
- **JS and JSON: Biome** (`biome.json`, `npm run lint:js`). Its formatter is off. Indentation is 2 spaces, set in `.editorconfig`. Three rules are off for some files only, because they are false positives there:
  - `noUnusedImports` for `app.js`, where the Bootstrap plugin imports must stay even though they look unused;
  - `noEmptyPattern` in the tests, because Playwright requires `({}, testInfo)`;
  - `noRedundantUseStrict` for the CommonJS config files.
- **SCSS: Stylelint** with `stylelint-config-standard-scss` (`.stylelintrc.json`, `npm run lint:scss`). `stylelint --fix` fixes most findings.
- **HTML: html-validate** with `html-validate:recommended` (`.htmlvalidate.json`, `npm run lint:html`). It checks the built pages in `_site-test`, because the templates contain Liquid. Fix each finding in the source template.
  - `docs/_plugins/strip-trailing-whitespace.rb` removes the trailing spaces that Liquid tags leave in the output.
  - `absence.spec.js` also validates the HTML of both absence cases, since their markup differs.

**Tests.** End-to-end tests use Playwright (`playwright.config.js`, `tests/e2e/*.spec.js`).
- **Build.** `tests/build.mjs` builds the site from the real data into `_site-test`, which is served on port 4100. It never touches `_site/` or the dev server. Its local `url` keeps Umami off, so test runs never count as visits.
- **Data settings as specifications.** A test that checks what a data setting does builds its own throwaway copy of the site with `buildSiteVariant()` (`tests/site-variant.js`). That function copies `docs/` to a temporary folder, changes the data, builds the copy, serves it, and deletes it on `close()`. `absence.spec.js` checks `absence.active: true`, then `false`, whatever the value in `me.yml`.
- **Data.** Tests read their expected values from the YAML data and the articles, through `tests/helpers.js`. They are not hard-coded, so new articles, places or sections are covered without editing the tests.
- **Projects.** The 6 profiles are desktop Chromium, Firefox and WebKit, Pixel 7, iPhone 14 and iPad. Checks that do not depend on the browser (links, sitemap) run on desktop-chromium only.
- **Pre-commit hook.** `simple-git-hooks` installs it (`npm install` reinstalls it) and it runs `npm run lint` (which builds the test site), then the Playwright tests on desktop-chromium and mobile-pixel. `git commit --no-verify` skips it.
- **CI.** `tests.yml` runs `npm run lint`, then `npx playwright test`, in the official Playwright Docker image, which already has the browsers and their system libraries. It can also be run on its own from the Actions tab. On failure it uploads the HTML report as the `playwright-report` artifact.
- **Playwright version.** `@playwright/test` is pinned to an exact version in `package.json`, and the image tag in `tests.yml` must match it. A step in `tests.yml` fails if they differ. When upgrading Playwright, change all three: `package.json`, the image tag and that check.

## Build
- Do not run or suggest the build commands, unless the user asks for "start dev": then use the `/start-dev` command, which first checks what is already running. When the user says "stop dev", use `/stop-dev`.

## Site to-do list
- The site to-do list is in `private/to-do.md`. When a task starts, move it to « En cours ». When it is done, move it to « Fait », with the date.

## Tone of the site texts
- The texts are written for patients. They must be professional, warm, reassuring and clear.
- Easy to read: short sentences, everyday words.
- Precise and accurate medical vocabulary that stays accessible: technical terms are explained when they are needed.
- The site texts are in French and always address the reader with « vous ».
