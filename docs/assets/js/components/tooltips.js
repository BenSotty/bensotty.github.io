import { Tooltip } from 'bootstrap';

// Bootstrap tooltips of the page ([data-bs-toggle="tooltip"]).
// Without a mouse (phones, tablets), hover does not exist: open them on tap.
export function initPageTooltips() {
  const noHover = window.matchMedia('(hover: none)').matches;
  const elements = [...document.querySelectorAll('[data-bs-toggle="tooltip"]')];

  elements.forEach((element) => {
    Tooltip.getOrCreateInstance(element, { trigger: noHover ? 'click' : 'hover focus' });
  });

  if (!noHover || elements.length === 0) {
    return;
  }

  // On touch screens, close the open tooltip when tapping anywhere else
  document.addEventListener('click', (event) => {
    elements.forEach((element) => {
      if (!element.contains(event.target)) {
        Tooltip.getInstance(element).hide();
      }
    });
  });
}
