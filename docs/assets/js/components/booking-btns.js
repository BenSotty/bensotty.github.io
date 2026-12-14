import { ActivityTracker } from  './activity-tracker';

export function initPageBookingBtns () {
  // The booking buttons are plain anchor links (#reservation): the browser scrolls by itself
  document.querySelectorAll(".booking-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const pagePath = window.location.pathname;

      ActivityTracker.getInstance().trackEvent("booking-link-clicked", {
        page: pagePath === "/" ? "home" : pagePath,
        href: btn.getAttribute("href")
      });
    });
  });

  document.querySelectorAll(".booking-cta").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      ActivityTracker.getInstance().trackEvent("booking-clicked", event.target.dataset);
    });
  });
};
