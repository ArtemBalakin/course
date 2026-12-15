/* Карточки задач на страницах услуг — в стиле блока «Что делаем» главной:
 * тёмная карточка с цветным акцентом, сверху мини-иллюстрация, под ней значок.
 * Иллюстрации без текста (кроме времени), поэтому одинаковы на всех языках. Стили — /assets/ab-pages.css (.tcard, .ta-*). */

const ICON = {
  bot: '<path fill="currentColor" d="M21.4 3.6 2.9 10.7c-1.2.5-1.2 1.2 0 1.6l4.6 1.4 1.8 5.4c.2.6.4.8.9.8.4 0 .6-.2.9-.5l2.2-2.1 4.6 3.4c.8.5 1.4.2 1.6-.8l3-14.3c.3-1.3-.5-1.9-1.1-1.4Zm-3.3 3.2-8.7 7.9-.3 3.6-1.6-4.9 10.6-6.6Z"/>',
  site: '<path fill="none" stroke="currentColor" stroke-width="2" d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm-9-9h18M12 3c2.5 2.6 3.5 5.6 3.5 9s-1 6.4-3.5 9c-2.5-2.6-3.5-5.6-3.5-9S9.5 5.6 12 3Z"/>',
  app: '<path fill="none" stroke="currentColor" stroke-width="2" d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',
  cal: '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2"/>',
  bell: '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4l2-2Zm4 4h4"/>',
  lock: '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3"/>',
  cart: '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M3 4h3l2 11h11l2-8H7M10 20h.01M17 20h.01"/>',
  user: '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9c.8-3.6 3.6-6 7-6s6.2 2.4 7 6"/>',
  plug: '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0V8Zm6 9v4"/>',
  page: '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M6 3h9l4 4v14H6zM9 12h7M9 16h5"/>',
  corp: '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M4 21V7l8-4 8 4v14M9 21v-5h6v5M8 10h.01M12 10h.01M16 10h.01"/>',
  blocks: '<path fill="none" stroke="currentColor" stroke-width="2" d="M4 4h16v5H4zM4 13h7v7H4zM15 13h5v7h-5z"/>',
  chart: '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
};

const ART = {
  chat: '<span class="ta-chat"><i class="in"></i><i class="out"></i><b></b><b></b></span>',
  slots: '<span class="ta-slots"><i>10:00</i><i>11:30</i><i class="on">12:00</i><i>14:00</i><i>15:30</i><i>17:00</i></span>',
  remind: '<span class="ta-rows"><i class="done"></i><i></i><i></i><em></em></span>',
  lessons: '<span class="ta-rows ta-lessons"><i class="done"></i><i class="done"></i><i class="lock"></i><s></s></span>',
  book: '<span class="ta-phone"><i class="hero"></i><i class="row on"></i><i class="row"></i><i class="row"></i><i class="btn"></i></span>',
  cart: '<span class="ta-phone ta-grid"><i></i><i></i><i></i><i></i><i class="btn"></i></span>',
  profile: '<span class="ta-phone ta-profile"><i class="ava"></i><i class="stat"></i><i class="stat"></i><i class="stat"></i><i class="row"></i><i class="row"></i></span>',
  server: '<span class="ta-nodes"><i></i><i class="mid"></i><i></i><b></b><b></b></span>',
  landing: '<span class="ta-browser"><u></u><b class="h"></b><b></b><b class="s"></b><em></em></span>',
  corp: '<span class="ta-browser ta-corp"><u></u><s></s><b class="h"></b><span class="cols"><i></i><i></i><i></i></span></span>',
  tilda: '<span class="ta-browser ta-tilda"><u></u><i class="b1"></i><i class="b2"></i><i class="b3"></i></span>',
  service: '<span class="ta-browser ta-dash"><u></u><span class="bars"><i></i><i></i><i></i><i></i><i></i><i></i></span></span>',
};

const ACCENT = ['sky', 'violet', 'lime', 'amber'];

/** Карточка задачи. kind — ключ ART, icon — ключ ICON, i — номер (для цвета), inner — HTML заголовка и текста. */
export function taskCard(i, kind, icon, inner, extraClass = '') {
  return `<article class="tcard tc-${ACCENT[i % ACCENT.length]}${extraClass ? ' ' + extraClass : ''}"><div class="tcard-art" aria-hidden="true">${ART[kind]}</div><span class="tcard-ico" aria-hidden="true"><svg viewBox="0 0 24 24">${ICON[icon]}</svg></span>${inner}</article>`;
}

/* Наборы для страниц: [вид иллюстрации, значок] в порядке задач в словаре генератора. */
export const ART_SETS = {
  bots: [['chat', 'bot'], ['slots', 'cal'], ['remind', 'bell'], ['lessons', 'lock']],
  apps: [['book', 'cal'], ['cart', 'cart'], ['profile', 'user'], ['server', 'plug']],
  sites: [['landing', 'page'], ['corp', 'corp'], ['tilda', 'blocks'], ['service', 'chart']],
};
