# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Professional website of an osteopath (benjamin-sotty.fr). All site content is in French.

## Commands

Development needs two processes running side by side:

```
npm run watch            # webpack: compile SCSS + JS into _site/dist/ on change
bundle exec jekyll serve # build and serve the site (Jekyll 4.4, source = ./docs)
```

Production assets: `npm run build`. There is no test suite and no linter.

Deployment goes through the GitHub Actions workflow "Deploy Jekyll site to Pages" (`.github/workflows/deploy.yml`). It is triggered manually only, because the trigger on push is commented out. It runs `jekyll build`, then `npm run build`, and uploads `_site/`.

## Architecture

**Two build tools write into the same `_site/` folder.** Jekyll renders HTML from `docs/` (set by `source: ./docs` in the root `_config.yml`). Webpack bundles `docs/assets/js/app.js` and the SCSS it imports into `_site/dist/` (`app-min.js` and `main.css`), and `docs/_includes/head.html` loads those two files. Because of `keep_files: ['dist']`, Jekyll does not delete the webpack output when it rebuilds. So, in CI, Jekyll must run before webpack, and in local development both processes must be running.

**Content is data-driven.** Business content is stored in YAML under `docs/_data/`. `me.yml` holds the contact details, `booking.yml` the consultation locations, prices and schedules, and `reviews.yml` the Google reviews, including the totals shown on the page. To change these, edit the YAML, not the templates.

**Home page.** The front matter of `docs/index.html` declares `sections` (title and anchor id). `header.html` loops over `page.sections` to build the navbar, which Bootstrap ScrollSpy then follows. The section partials live in `docs/_includes/home/`. Long texts are stored as Markdown includes (`home/about-me/texts/*.md`), captured, then passed to `section.html`.

**Layouts.** `minimal.html` is used by the home page and `article.html` by Markdown articles in `docs/articles/`. In `article.html`, the front-matter key `articleType` is added as a CSS class on the content column. With `articleType: expandable-text-list`, the JS turns each `h2` and the paragraphs after it into a collapsible block: the first paragraph stays visible, and blocks with fewer than 2 paragraphs are left unchanged.

**JS.** This is vanilla ES modules bundled by webpack, with no framework. `app.js` imports only the Bootstrap plugins it uses (Collapse, Offcanvas, ScrollSpy). Any other Bootstrap plugin must be added to that import. `on-dom-ready.js` removes the `js-not-loaded` class from `body`, then runs each `init*` function from `components/`. Components find their elements through CSS classes (`.booking-btn`, `.booking-cta`, `.expandable-text-list`, …).

**Analytics.** `components/activity-tracker.js` wraps `umami.track`. The Umami script loads, and `window.activityTrackerEnabled` is true, only when `site.url` is `https://benjamin-sotty.fr`, which is the production build. Locally, `jekyll serve` replaces `site.url` with localhost, so events are only logged to the console. Interactions to track call `ActivityTracker.getInstance().trackEvent(name, data)`.

**SCSS.** `styles.scss` imports Bootstrap one part at a time. Unused parts stay commented out, so an unstyled Bootstrap component probably needs its import uncommented. Bootstrap variables are overridden in `variables.scss`, which is imported before Bootstrap's own variables. Styles for `sm` and up live in separate `*-sm.scss` files, imported inside `media-breakpoint-up(sm)`.

## Build
- Ne lance pas et ne propose pas les commandes de build, sauf quand l'utilisateur demande « start dev » : utilise alors la commande `/start-dev`, qui vérifie d'abord ce qui tourne déjà. Quand il dit « stop dev », utilise `/stop-dev`.

## To-do du site
- La to-do du site est dans `private/to-do.md`. Quand on commence une tâche, déplace-la dans « En cours ». Quand elle est finie, déplace-la dans « Fait », avec la date.

## Ton des textes du site
- Les textes s'adressent aux patients. Ils doivent être professionnels, chaleureux, rassurants et clairs.
- Facile à lire : phrases courtes, vocabulaire courant
- Lexique médical précis et juste tout en restant accessible : termes techniques expliqués quand ils sont nécessaires.
- Toujours vouvoyer le lecteur.