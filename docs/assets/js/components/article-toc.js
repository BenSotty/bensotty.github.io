import { Offcanvas } from 'bootstrap';

// Table of contents ("Dans cet article") of the articles with more than 2 h2, with a link to each h2.
// editorial.html decides which articles get one: editorial-header.html then adds "Dans cet article" to the header.
// - The box sits in the text, before the first h2.
// - A copy of the links goes at the top of the panel on the right (.article-toc-offcanvas), opened from
//   anywhere on the page by "Dans cet article" from md, by the burger icon below md.
// The link of the section being read is shown in bold in both.
// In a FAQ article (expandable-text-list.js), the links also open their block.

// Space below the header where a heading counts as being read
const ACTIVE_OFFSET = 24;

export function initArticleToc() {
  const panel = document.querySelector('.article-toc-offcanvas');
  const content = document.querySelector('.editorial-content');

  // Only the articles with a table of contents (has_toc) have its place in the panel; an advice page never does
  if (!panel || !content || !panel.querySelector('.article-menu-toc')) {
    return;
  }

  const headings = [...content.querySelectorAll('h2')];

  if (headings.length === 0) {
    return;
  }

  // kramdown gives an id to every heading: this is only a fallback
  headings.forEach((heading, index) => {
    if (!heading.id) {
      heading.id = `section-${index + 1}`;
    }
  });

  const nav = createElement('nav', 'article-toc');
  const header = createElement('div', 'article-toc-header');

  nav.setAttribute('aria-label', 'Sommaire');
  header.append(createTitle());
  nav.append(header, createList(headings, 'article-toc-list'));

  headings[0].before(nav);
  fillOffcanvas(panel, headings);
  highlightCurrentSection(headings);
}

function createElement(tag, className) {
  const element = document.createElement(tag);

  element.className = className;
  return element;
}

function createTitle() {
  const title = createElement('p', 'article-toc-title');

  title.textContent = 'Dans cet article';
  return title;
}

function createList(headings, className) {
  const items = createElement('ol', className);

  headings.forEach((heading) => {
    const item = document.createElement('li');
    const link = document.createElement('a');

    link.href = `#${heading.id}`;
    link.textContent = heading.textContent.trim();
    item.append(link);
    items.append(item);
  });

  return items;
}

// Copy of the links in the panel of the header (Bootstrap Offcanvas, opened by the button of the header).
// A link closes the panel first, then does what the same link of the box does
// (scroll, or open the block of a FAQ): the page cannot scroll while the panel is open.
function fillOffcanvas(panel, headings) {
  const offcanvas = Offcanvas.getOrCreateInstance(panel);
  const list = createList(headings, 'article-toc-menu-list');

  list.addEventListener('click', (event) => {
    const link = event.target.closest('a');

    if (!link) {
      return;
    }

    event.preventDefault();
    panel.addEventListener('hidden.bs.offcanvas', () => {
      document.querySelector(`.article-toc-list a[href="${link.getAttribute('href')}"]`)?.click();
    }, { once: true });
    offcanvas.hide();
  });

  // Under the "Dans cet article" heading of small screens, above the site links of the panel
  panel.querySelector('.article-menu-toc').append(list);
}

// Bold link for the last heading that has gone under the header.
// At the very bottom of the page, the last section is the one being read.
function highlightCurrentSection(headings) {
  const links = [...document.querySelectorAll('.article-toc-list a, .article-toc-menu-list a')];
  const header = document.querySelector('.editorial-header');
  let scheduled = false;

  const update = () => {
    scheduled = false;

    const limit = (header ? header.offsetHeight : 0) + ACTIVE_OFFSET;
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    let active = null;

    if (atBottom) {
      active = headings[headings.length - 1];
    } else {
      headings.forEach((heading) => {
        if (heading.getBoundingClientRect().top <= limit) {
          active = heading;
        }
      });
    }

    links.forEach((link) => {
      const isActive = active !== null && decodeURIComponent(link.hash.slice(1)) === active.id;

      link.classList.toggle('active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  const schedule = () => {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(update);
    }
  };

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  update();
}
