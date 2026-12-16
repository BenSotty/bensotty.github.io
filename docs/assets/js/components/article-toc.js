// Adds a table of contents ("Dans cet article") at the top of each article that has more than 2 h2,
// with a link to each h2. In a FAQ article (expandable-text-list.js), the links also open their block.

const MIN_HEADINGS = 3;

export function initArticleToc() {
  document.querySelectorAll('.article-content').forEach((content) => {
    const headings = [...content.querySelectorAll('h2')];

    if (headings.length < MIN_HEADINGS) {
      return;
    }

    const nav = document.createElement('nav');
    const header = document.createElement('div');
    const title = document.createElement('p');
    const items = document.createElement('ol');

    nav.className = 'article-toc';
    nav.setAttribute('aria-label', 'Sommaire');
    header.className = 'article-toc-header';
    title.className = 'article-toc-title';
    title.textContent = 'Dans cet article';
    items.className = 'article-toc-list';

    headings.forEach((heading, index) => {
      const item = document.createElement('li');
      const link = document.createElement('a');

      // kramdown gives an id to every heading: this is only a fallback
      if (!heading.id) {
        heading.id = `section-${index + 1}`;
      }
      link.href = `#${heading.id}`;
      link.textContent = heading.textContent.trim();
      item.append(link);
      items.append(item);
    });

    header.append(title);
    nav.append(header, items);
    headings[0].before(nav);
  });
}
