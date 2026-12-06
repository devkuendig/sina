import { chromium } from 'playwright-core';
import path from 'path'; import { pathToFileURL } from 'url';
const exe = path.join(import.meta.dirname, '.browsers/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell');
const b = await chromium.launch({ executablePath: exe, args: ['--no-sandbox'] });
for (const [w, h, name] of [[390, 844, 'hoch'], [844, 390, 'quer']]) {
  const pg = await b.newPage({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true });
  pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto(pathToFileURL(path.resolve(import.meta.dirname, '../index.html')).href);
  await pg.tap('#play'); await pg.waitForTimeout(1500);
  console.log(name, await pg.evaluate(() => [document.body.className, !!document.fullscreenElement, document.getElementById('wrap').getBoundingClientRect().width]));
  await pg.screenshot({ path: path.resolve(import.meta.dirname, `../preview/${name}.jpg`), type: 'jpeg', quality: 60 });
}
await b.close();
