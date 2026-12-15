/* Короткие слова (предлоги, союзы, частицы) не остаются в конце строки:
 * пробел после них заменяется на неразрывный, пробел перед тире — тоже.
 * Правится только видимый текст <body>: вне тегов, атрибутов, <script>, <style>. */
const WORDS = {
  ru: 'а|в|во|и|к|ко|о|об|обо|с|со|у|я|не|ни|но|на|по|за|от|до|из|изо|без|для|при|про|над|под|что|как|или|если|чтобы|это|их|его|её|мы|вы',
  kk: 'және|немесе|мен|бен|пен|не|да|де|бұл|сол|әр|біз|сіз|а|и|в|с|у|о',
  en: 'a|an|the|and|or|but|nor|of|to|in|on|at|by|for|with|from|as|if|our|we|you|your|is|are|no|not',
};

export function noHang(html) {
  const lang = (html.match(/<html[^>]*\blang="([a-z]+)/i) || [])[1] || 'ru';
  const words = WORDS[lang] || WORDS.ru;
  const re = new RegExp(`(?<=^|[\\s\\u00a0(«"„/])(${words}) (?=\\S|$)`, 'giu');
  const i = html.indexOf('<body');
  if (i < 0) return html;
  const parts = html.slice(i).split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<textarea[\s\S]*?<\/textarea>|<[^>]+>)/);
  return html.slice(0, i) + parts.map(p => p.startsWith('<') ? p
    : p.replace(re, '$1 ').replace(/ (—|–)(?= )/g, ' $1')).join('');
}
