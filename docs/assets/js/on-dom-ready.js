import { initArticleHeader } from './components/article-header';
import { initPageBookingBtns } from './components/booking-btns';
import { initPageCollapseableLists } from './components/collapsable-list';
import {initPageExpandableTextLists } from './components/expandable-text-list';
import { NavBarMenu, NAV_BAR_MENU_ID } from  './components/nav-bar-menu';

export default class OnDomReady {
  async run () {
    document.querySelector("body").classList.remove("js-not-loaded");
    initPageBookingBtns();
    // Articles have their own header, without this menu
    if (document.getElementById(NAV_BAR_MENU_ID)) {
      new NavBarMenu(NAV_BAR_MENU_ID);
    }
    initArticleHeader();
    initPageCollapseableLists();
    await document.fonts.ready;
    initPageExpandableTextLists();
  }
}
