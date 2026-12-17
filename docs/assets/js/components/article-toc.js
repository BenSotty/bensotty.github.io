import { Offcanvas } from 'bootstrap';

// Table of contents ("Dans cet article") of the articles with more than 2 h2, with a link to each h2.
// article.html decides which articles get one: article-header.html then adds the button of the header
// and the panel it opens on the right (.article-toc-offcanvas).
// - The box sits in the text, before the first h2.
// - The button of the header (burger icon below lg, "Dans cet article" and a chevron from lg)
//   opens a copy of the links in the panel, from anywhere on the page.
// The link of the section being read is shown in bold in both.
// In a FAQ article (expandable-text-list.js), the links also open their block.

// Space below the header where a heading counts as being read
const ACTIVE_OFFSET = 24;

export function initArticleToc() {
  const panel = document.querySelector('.article-toc-offcanvas');
  const content = document.querySelector('.article-content');

  if (!panel || !content) {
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
// The button says whether the panel is open (aria-expanded): its chevron turns over.
function fillOffcanvas(panel, headings) {
  const button = document.querySelector('.article-header-toc-btn');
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

  panel.querySelector('.offcanvas-body').append(list);

  if (button) {
    panel.addEventListener('show.bs.offcanvas', () => button.setAttribute('aria-expanded', 'true'));
    panel.addEventListener('hide.bs.offcanvas', () => button.setAttribute('aria-expanded', 'false'));
  }
}

// Bold link for the last heading that has gone under the header.
// At the very bottom of the page, the last section is the one being read.
function highlightCurrentSection(headings) {
  const links = [...document.querySelectorAll('.article-toc-list a, .article-toc-menu-list a')];
  const header = document.querySelector('.article-header');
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
