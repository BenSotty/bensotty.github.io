// Shows the title of an article or an advice page in the header once the h1 has scrolled behind it
export function initEditorialHeader() {
  const header = document.querySelector('.editorial-header');
  const heading = document.querySelector('.editorial h1');

  if (!header || !heading) {
    return;
  }

  header.querySelector('.editorial-header-title').textContent = heading.textContent;

  const headerHeight = header.offsetHeight;
  const observer = new IntersectionObserver(([entry]) => {
    const isBehindHeader = !entry.isIntersecting && entry.boundingClientRect.bottom <= headerHeight;

    header.classList.toggle('show-title', isBehindHeader);
  }, { rootMargin: `-${headerHeight}px 0px 0px 0px` });

  observer.observe(heading);
}

// The buttons of the header that open the panel on the right ("Dans cet article" from lg,
// the burger icon below lg) say whether it is open (aria-expanded): the chevron turns over
export function initArticleMenu() {
  const panel = document.querySelector('.article-toc-offcanvas');

  if (!panel) {
    return;
  }

  const buttons = document.querySelectorAll('[aria-controls="article-toc-offcanvas"]');
  const setExpanded = (expanded) => {
    for (const button of buttons) {
      button.setAttribute('aria-expanded', expanded);
    }
  };

  panel.addEventListener('show.bs.offcanvas', () => setExpanded('true'));
  panel.addEventListener('hide.bs.offcanvas', () => setExpanded('false'));
}
