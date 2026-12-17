// Turns each h2 of an .expandable-text-list, and the elements that follow it, into a collapsible block:
// the first element stays visible, the others are revealed by "Lire plus".
// Inside a FAQ article (.article-content), a "Tout déplier" button is added to the table of contents.

let expandableCount = 0;

function createElement(tagName, className, text) {
  const element = document.createElement(tagName);

  if (className) {
    element.className = className;
  }
  if (text) {
    element.textContent = text;
  }

  return element;
}

function createToggleButton(className, label, bodyId) {
  const button = createElement('button', `expandable-toggle ${className}`, label);

  button.type = 'button';
  button.setAttribute('aria-controls', bodyId);
  button.setAttribute('aria-expanded', 'false');

  return button;
}

// Puts the button at the end of the last paragraph, or after the element when it is not a paragraph
function appendInline(container, button) {
  const lastElement = container.lastElementChild;

  if (lastElement && lastElement.tagName === 'P') {
    lastElement.append(' ', button);
  } else {
    container.append(button);
  }
}

function isOpen(expandable) {
  return expandable.classList.contains('is-open');
}

// The table of contents may sit in the left column, outside the article: its blocks are looked up in the page
function updateToggleAllButtons() {
  const expandables = [...document.querySelectorAll('.article-content .expandable-text')];
  const allOpen = expandables.every(isOpen);

  document.querySelectorAll('.article-toc-toggle-all').forEach((button) => {
    button.textContent = allOpen ? 'Tout replier' : 'Tout déplier';
    button.setAttribute('aria-pressed', String(allOpen));
  });
}

function setOpen(expandable, open) {
  expandable.classList.toggle('is-open', open);
  expandable.querySelectorAll('.expandable-toggle').forEach((button) => {
    button.setAttribute('aria-expanded', String(open));
  });
  // Hidden text must not be reachable with the keyboard
  expandable.querySelector('.expandable-body').inert = !open;
  updateToggleAllButtons();
}

function buildExpandable(list, heading, elements, nextElement) {
  const bodyId = `expandable-body-${++expandableCount}`;
  const expandable = createElement('div', 'expandable-text');
  const header = createElement('div', 'expandable-header');
  const body = createElement('div', 'expandable-body');

  body.id = bodyId;

  // The heading text becomes a button, so that the block can be opened with the keyboard
  const titleButton = createToggleButton('expandable-title', '', bodyId);
  const chevron = createElement('i', 'bi bi-chevron-down');

  chevron.setAttribute('aria-hidden', 'true');
  titleButton.append(...heading.childNodes, chevron);
  heading.append(titleButton);

  header.append(heading, elements[0]);
  body.append(...elements.slice(1));
  appendInline(header, createToggleButton('expandable-more', 'Lire plus', bodyId));
  appendInline(body, createToggleButton('expandable-less', 'Réduire', bodyId));

  expandable.append(header, body);
  list.insertBefore(expandable, nextElement);

  expandable.addEventListener('click', (event) => {
    const onToggle = event.target.closest('.expandable-toggle');

    if (!onToggle) {
      // Links keep working, selecting text does not toggle, and an open block only closes from its buttons
      const hasSelection = window.getSelection().toString().length > 0;

      if (event.target.closest('a') || hasSelection || isOpen(expandable)) {
        return;
      }
    }

    setOpen(expandable, !isOpen(expandable));
  });

  setOpen(expandable, false);

  return expandable;
}

// Adds "Tout déplier" to the table of contents of the article (article-toc.js),
// and makes its links open the block they point to (the panel of the header goes through them).
// From lg the table of contents sits in the left column, outside the article content.
function connectTableOfContents(expandables) {
  const nav = document.querySelector('.article-toc');

  if (!nav) {
    return;
  }

  const toggleAll = createElement('button', 'article-toc-toggle-all');

  toggleAll.type = 'button';
  toggleAll.addEventListener('click', () => {
    const open = !expandables.every(isOpen);

    expandables.forEach((expandable) => {
      setOpen(expandable, open);
    });
  });
  nav.querySelector('.article-toc-header').append(toggleAll);

  document.querySelectorAll('.article-toc-list a').forEach((link) => {
    link.addEventListener('click', (event) => {
      const id = decodeURIComponent(link.hash.slice(1));

      // A heading outside a block (a section too short to collapse) keeps the default jump
      if (!document.getElementById(id)?.closest('.expandable-text')) {
        return;
      }

      event.preventDefault();
      history.pushState(null, '', link.hash);
      openTarget(id);
    });
  });

  updateToggleAllButtons();
}

// Opens the block that contains the element with this id, then scrolls to it
function openTarget(id) {
  const target = id ? document.getElementById(id) : null;
  const expandable = target?.closest('.expandable-text');

  if (!expandable) {
    return;
  }

  setOpen(expandable, true);
  target.scrollIntoView({ block: 'start' });
}

function openTargetFromHash() {
  openTarget(decodeURIComponent(window.location.hash.slice(1)));
}

function updateHeightsAndRestoreState(expandable, wasOpen) {
  const body = expandable.querySelector('.expandable-body');
  const openHeight = body.scrollHeight;

  body.style.setProperty('--open-height', `${openHeight}px`);

  if (!wasOpen) {
    expandable.classList.remove('is-open');
  }
}

function updateAllExpandableTextHeights() {
  document.querySelectorAll('.expandable-text').forEach((expandable) => {
    const wasOpen = isOpen(expandable);

    if (!wasOpen) {
      expandable.classList.add('is-open');
    }
    updateHeightsAndRestoreState(expandable, wasOpen);
  });
};

export function initPageExpandableTextLists() {
  document.querySelectorAll('.expandable-text-list').forEach((list) => {
    const expandables = [];

    list.querySelectorAll('h2').forEach((heading, index) => {
      const elements = [];

      let element = heading.nextElementSibling;

      while (element && element.tagName !== 'H2') {
        elements.push(element);
        element = element.nextElementSibling;
      }

      if (elements.length < 2) {
        return;
      }

      if (!heading.id) {
        heading.id = `section-${index + 1}`;
      }

      expandables.push(buildExpandable(list, heading, elements, element));
    });

    if (list.classList.contains('article-content') && expandables.length > 1) {
      connectTableOfContents(expandables);
    }
  });

  requestAnimationFrame(() => {
    updateAllExpandableTextHeights();
    openTargetFromHash();
  });

  // The open heights depend on the font: measure them again once it is loaded
  document.fonts.ready.then(updateAllExpandableTextHeights);

  window.addEventListener('hashchange', openTargetFromHash);

  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);

    resizeTimeout = setTimeout(() => {
      updateAllExpandableTextHeights();
    }, 50);
  });
};
