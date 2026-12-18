import { initEditorialHeader, initArticleMenu } from './components/editorial-header';
import { initArticleSources } from './components/article-sources';
import { initArticleToc } from './components/article-toc';
import { initPageBookingBtns } from './components/booking-btns';
import { initPageCollapseableLists } from './components/collapsable-list';
import {initPageExpandableTextLists } from './components/expandable-text-list';
import { NavBarMenu, NAV_BAR_MENU_ID } from  './components/nav-bar-menu';
import { initPageTooltips } from './components/tooltips';
import { initPatientModels } from './components/patient-model';

export default class OnDomReady {
  async run () {
    document.querySelector("body").classList.remove("js-not-loaded");
    initPageBookingBtns();
    // Articles have their own header, without this menu
    if (document.getElementById(NAV_BAR_MENU_ID)) {
      new NavBarMenu(NAV_BAR_MENU_ID);
    }
    initEditorialHeader();
    initArticleMenu();
    initPageTooltips();
    initPageCollapseableLists();
    // Before the expandable blocks, which add "Tout déplier" to it
    initArticleToc();
    initArticleSources();
    initPatientModels();
    // Collapse the blocks right away: the page must not change height after it shows,
    // or the header links would scroll to a wrong position
    initPageExpandableTextLists();
  }
}
