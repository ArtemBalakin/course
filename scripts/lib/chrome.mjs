/* Общая шапка и подвал для страниц услуг и документов — как на главной (scripts/templates/home.ru.html).
 * Стили: /assets/ab.css (общие) + /assets/ab-pages.css (внутренние страницы). Меню: /assets/ab.js.
 */
export const ASSET_V = '20261218-2';
const homePath = { ru: '/', kk: '/kk/', en: '/en/' };
const T = {
  ru: { home: 'AB/digital — на главную', main: 'Основное меню', mobile: 'Мобильное меню', open: 'Открыть меню', cases: 'Кейсы', services: 'Услуги', how: 'Как работаем', contacts: 'Контакты', cta: 'Обсудить проект', tg: 'Написать в Telegram', lang: 'Язык сайта', privacy: 'Политика конфиденциальности', docs: 'Документы' },
  kk: { home: 'AB/digital — басты бет', main: 'Негізгі мәзір', mobile: 'Мобильді мәзір', open: 'Мәзірді ашу', cases: 'Кейстер', services: 'Қызметтер', how: 'Қалай жұмыс істейміз', contacts: 'Байланыс', cta: 'Жобаны талқылау', tg: 'Telegram-да жазу', lang: 'Сайт тілі', privacy: 'Құпиялылық саясаты', docs: 'Құжаттар' },
  en: { home: 'AB/digital — home', main: 'Main navigation', mobile: 'Mobile navigation', open: 'Open menu', cases: 'Cases', services: 'Services', how: 'How we work', contacts: 'Contacts', cta: 'Discuss a project', tg: 'Message us on Telegram', lang: 'Site language', privacy: 'Privacy policy', docs: 'Documents' },
};
const label = { ru: 'RU', kk: 'ҚАЗ', en: 'EN' };

export const chromeCss = `<link rel="stylesheet" href="/assets/ab.css?v=${ASSET_V}"><link rel="stylesheet" href="/assets/ab-pages.css?v=${ASSET_V}">`;
export const chromeJs = `<script src="/assets/ab.js?v=${ASSET_V}" defer></script>`;

/** pathFor(lang) — адрес этой же страницы на другом языке; null — переключатель не показываем.
 *  sections — [[href, подпись], …]: разделы текущей страницы; тогда меню шапки ведёт по ним, а не по главной. */
export function siteHeader(lang, pathFor, sections) {
  const t = T[lang], h = homePath[lang];
  const sw = pathFor ? `<nav class="lang-switch" aria-label="${t.lang}">${['ru', 'kk', 'en'].map(l => `<a href="${pathFor(l)}" hreflang="${l}" lang="${l}"${l === lang ? ' aria-current="page"' : ''}>${label[l]}</a>`).join('')}</nav>` : '';
  const links = sections
    ? sections.map(([href, text]) => `<a href="${href}">${text}</a>`).join('')
    : `<a href="${h}#cases">${t.cases}</a><a href="${h}#services">${t.services}</a><a href="${h}#how">${t.how}</a><a href="${h}#contact">${t.contacts}</a>`;
  const cta = sections ? '#contact' : `${h}#contact`;
  return `<header class="top${sections ? ' top-sections' : ''}"><div class="top-in"><a class="logo" href="${h}" aria-label="${t.home}"><span class="logo-mark" aria-hidden="true">a<i>.</i></span>AB/digital</a><nav class="nav" aria-label="${t.main}">${links}</nav><a class="btn btn-ghost btn-sm top-cta" href="${cta}">${t.cta}</a>${sw}<button class="menu-btn" type="button" aria-expanded="false" aria-controls="m-nav" aria-label="${t.open}"><span></span><span></span></button></div><nav class="m-nav" id="m-nav" aria-label="${t.mobile}" hidden>${links}<a href="https://t.me/ArtemBalakin" target="_blank" rel="noopener noreferrer">${t.tg}</a>${sw}</nav></header>`;
}

export function siteFooter(lang) {
  const t = T[lang], h = homePath[lang];
  const privacy = lang === 'ru' ? `<a href="/legal/privacy/">${t.privacy}</a>` : '';
  return `<footer class="panel foot"><div class="foot-in"><a class="logo" href="${h}"><span class="logo-mark" aria-hidden="true">a<i>.</i></span>AB/digital</a><p>© 2026 AB/digital · <a href="mailto:admin@ab-digital.kz">admin@ab-digital.kz</a> · <a href="tel:+77078360420">+7 707 836 04 20</a></p><nav aria-label="${t.docs}"><a href="${h === '/' ? '' : h.slice(0, -1)}/services/">${t.services}</a>${privacy}</nav></div></footer>`;
}
