// The "Sources" list of an article is closed in a <details class="article-sources">.
// A numbered call (<sup><a href="#source-N">) opens it first, so that the browser can scroll to the source.

// Opens the sources list that contains this id, and returns the element (or null)
function openSourcesOf(id) {
  const target = id ? document.getElementById(id) : null;
  const details = target?.closest('details.article-sources');

  if (details) {
    details.open = true;
  }

  return target;
}

export function initArticleSources() {
  if (!document.querySelector('details.article-sources')) {
    return;
  }

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#source-"]');

    if (link) {
      openSourcesOf(decodeURIComponent(link.hash.slice(1)));
    }
  });

  // A link from another page, e.g. /articles/arthrose-vivre-sans-douleur#source-3
  const openFromHash = () => {
    const id = decodeURIComponent(window.location.hash.slice(1));

    if (id.startsWith('source-')) {
      openSourcesOf(id)?.scrollIntoView({ block: 'start' });
    }
  };

  openFromHash();
  window.addEventListener('hashchange', openFromHash);
}
