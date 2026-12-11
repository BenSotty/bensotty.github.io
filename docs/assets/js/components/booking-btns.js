import { ActivityTracker } from  './activity-tracker';

export function initPageBookingBtns () {
  const bookBtnElts = document.querySelectorAll(".booking-btn");
  [...bookBtnElts].map((elt) => {
    elt.addEventListener("click", function (e) {
      const bookNavItem = document.querySelector('#header-navbar .nav-booking-link');

      // Without the navbar link, let the button follow its own href
      if (!bookNavItem) {
        return;
      }

      e.preventDefault();
      bookNavItem.click();
    });
  });

  document.querySelectorAll(".booking-cta").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      ActivityTracker.getInstance().trackEvent("booking-clicked", event.target.dataset);
    });
  });
};
