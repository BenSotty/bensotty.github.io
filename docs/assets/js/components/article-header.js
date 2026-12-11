// Shows the article title in the header once the h1 has scrolled behind it
export function initArticleHeader() {
  const header = document.querySelector('.article-header');
  const heading = document.querySelector('.article h1');

  if (!header || !heading) {
    return;
  }

  header.querySelector('.article-header-title').textContent = heading.textContent;

  const headerHeight = header.offsetHeight;
  const observer = new IntersectionObserver(([entry]) => {
    const isBehindHeader = !entry.isIntersecting && entry.boundingClientRect.bottom <= headerHeight;

    header.classList.toggle('show-title', isBehindHeader);
  }, { rootMargin: `-${headerHeight}px 0px 0px 0px` });

  observer.observe(heading);
}
