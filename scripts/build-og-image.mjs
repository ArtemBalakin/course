/* Renders scripts/templates/og-image.html to site/assets/og/og-{ru,kk,en}.png (1200x630) with headless Chrome.
 * Usage: node scripts/build-og-image.mjs   (set CHROME_PATH if Chrome is elsewhere)
 * After a redesign change OG_V in scripts/lib/og.mjs, so messengers fetch the new picture.
 */
import { execFileSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const chrome = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const source = pathToFileURL(path.join(root, 'scripts/templates/og-image.html')).href;
fs.mkdirSync(path.join(root, 'site/assets/og'), { recursive: true });

for (const lang of ['ru', 'kk', 'en']) {
  const target = path.join(root, `site/assets/og/og-${lang}.png`);
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'og-chrome-'));
  execFileSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', '--allow-file-access-from-files', '--virtual-time-budget=4000', `--user-data-dir=${profile}`, '--window-size=1200,630', `--screenshot=${target}`, `${source}?lang=${lang}`], { stdio: 'ignore' });
  fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  console.log('wrote', path.relative(root, target), fs.statSync(target).size, 'bytes');
}
