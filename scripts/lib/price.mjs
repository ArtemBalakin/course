/* Цены в тенге в видимом тексте страницы оборачиваются в <span data-kzt="70000">…</span>.
 * /assets/ab.js по стране посетителя (/api/geo) показывает их в ₸ (Казахстан), ₽ (Россия) или $ (остальные).
 * Меняется только <body> вне <script>/<style> и вне атрибутов: заголовки, описания и Schema.org остаются в тенге. */
const AMOUNT = /(\d{1,3}(?:[ \u00a0\u202f,]\d{3})+)(\s|\u00a0)?₸/g;

export function wrapPrices(html) {
  const i = html.indexOf('<body');
  if (i < 0) return html;
  const head = html.slice(0, i);
  const body = html.slice(i).split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>)/);
  return head + body.map(part => part.startsWith('<') ? part : part.replace(AMOUNT, (m, n) =>
    `<span data-kzt="${n.replace(/\D/g, '')}">${m}</span>`)).join('');
}

import { noHang } from './typo.mjs';
/* Всё, что делается с готовой страницей перед записью: цены и неразрывные пробелы. */
export const finalize = html => noHang(wrapPrices(html));
