import { Offcanvas } from 'bootstrap';
import { ActivityTracker } from  './activity-tracker';

export const NAV_BAR_MENU_ID = 'offcanvasNavbar';

// Tolerance in pixels when comparing a section with the bottom of the header
const ACTIVE_SECTION_TOLERANCE = 4;

export class NavBarMenu {
  constructor(id) {
    this.menuElt = document.getElementById(id);
    this.menu = Offcanvas.getOrCreateInstance(this.menuElt);
    this.header = document.querySelector('header');
    // Section links, and the article links of the "Articles" menu (md and up)
    this.links = [...this.menuElt.querySelectorAll('.nav-link, .dropdown-item')];
    this.links.forEach((link) => {
      link.addEventListener('click', event => {
        this.onLinkClicked(event);
      });
    });
    this.activityTracker = ActivityTracker.getInstance();
    this.initActiveLink();
  }
  onLinkClicked (event) {
    const link = event.currentTarget;
    // Links to another page (articles) open normally
    const isSectionLink = link.getAttribute('href').startsWith('#');

    if (isSectionLink && this.isMenuOpen()) {
      // On mobile, close the menu first, then scroll to the section
      event.preventDefault();
      this.menuElt.addEventListener('hidden.bs.offcanvas', () => {
        this.scrollToSection(link.hash);
      }, { once: true });
      this.closeMenu();
    }

    this.trackNalinkClicked(link);
  }
  // Does what the anchor link would do: put the hash in the address and scroll.
  // scrollIntoView follows the CSS scroll-padding-top (header) and smooth scroll.
  scrollToSection (hash) {
    const section = document.getElementById(hash.slice(1));

    if (!section) {
      return;
    }

    if (window.location.hash !== hash) {
      history.pushState(null, '', hash);
    }
    section.scrollIntoView();
  }
  isMenuOpen () {
    return this.menuElt.classList.contains('show');
  }
  closeMenu () {
    this.menu.hide();
  }
  // Shows in bold the link of the section being read: the last section whose top has
  // gone under the header. At the very bottom of the page, the last section is active,
  // since it may be too short to reach the header.
  initActiveLink () {
    this.sections = this.links
      .map((link) => ({ link, section: document.getElementById(link.hash.slice(1)) }))
      .filter(({ section }) => section);

    if (this.sections.length === 0) {
      return;
    }

    let frame;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => this.updateActiveLink());
    };

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    // Opening or closing a collapsible block changes the page height without scrolling
    document.addEventListener('transitionend', update);
    this.updateActiveLink();
  }
  updateActiveLink () {
    const headerBottom = this.header.getBoundingClientRect().bottom;
    const isAtBottom = window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - ACTIVE_SECTION_TOLERANCE;
    let active = null;

    if (isAtBottom) {
      active = this.sections[this.sections.length - 1];
    } else {
      this.sections.forEach((item) => {
        if (item.section.getBoundingClientRect().top <= headerBottom + ACTIVE_SECTION_TOLERANCE) {
          active = item;
        }
      });
    }

    this.sections.forEach((item) => {
      const isActive = item === active;

      item.link.classList.toggle('active', isActive);
      if (isActive) {
        item.link.setAttribute('aria-current', 'location');
      } else {
        item.link.removeAttribute('aria-current');
      }
    });
  }
  trackNalinkClicked (link) {
    const isBooking = link.classList.contains('nav-booking-link');
    const event = isBooking ? "booking-link-clicked" : "nav-link-clicked";
    const pagePath = window.location.pathname;
    const isHome = pagePath === "/";
    const data = {
      page: isHome ? "home" : pagePath,
      href: link.getAttribute("href")
    };

    this.activityTracker.trackEvent(event, data);
  }
}
