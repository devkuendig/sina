// usage: node snap.mjs t1 t2 ...  -> writes ../frames-preview/t.png
import path from 'path';
import fs from 'fs';
import { chromium } from 'playwright-core';
import { pathToFileURL } from 'url';
const exe = path.join(import.meta.dirname, '.browsers/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell');
const root = path.resolve(import.meta.dirname, '..');
const out = path.join(root, 'preview'); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: exe, args: ['--no-sandbox'] });
const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } });
pg.on('pageerror', e => console.error('PAGE ERROR', e.message));
await pg.goto(pathToFileURL(path.join(root, 'index.html')).href + '#capture');
await pg.evaluate(() => document.fonts.ready);
for (const t of process.argv.slice(2)) {
  await pg.evaluate(t => window.FILM.renderAt(+t), t);
  await pg.locator('#wrap').screenshot({ path: path.join(out, `t${t}.jpg`), type: 'jpeg', quality: 70 });
}
await b.close();
