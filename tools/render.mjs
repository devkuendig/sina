// Renders the film frame-by-frame to ../sina-und-s-fuur.mp4
import { chromium } from 'playwright-core';
import { spawn } from 'child_process';
import { pathToFileURL } from 'url';
import { createRequire } from 'module';
import path from 'path';
const ffmpeg = createRequire(import.meta.url)('ffmpeg-static');
const root = path.resolve(import.meta.dirname, '..');
const exe = path.join(import.meta.dirname, '.browsers/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell');
const FPS = +(process.env.FPS || 30);
const b = await chromium.launch({ executablePath: exe, args: ['--no-sandbox'] });
const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } });
await pg.goto(pathToFileURL(path.join(root, 'index.html')).href + '#capture');
await pg.evaluate(() => document.fonts.ready);
const DUR = await pg.evaluate(() => window.FILM.DUR);
const ff = spawn(ffmpeg, ['-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-i', path.join(root, 'ton.m4a'),
  '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'slow', '-c:a', 'copy', '-shortest', '-movflags', '+faststart',
  path.join(root, 'sina-und-s-fuur.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
const N = Math.round(DUR * FPS);
for (let i = 0; i < N; i++) {
  await pg.evaluate(t => window.FILM.renderAt(t), i / FPS);
  const img = await pg.locator('#wrap').screenshot({ type: 'jpeg', quality: 95 });
  if (!ff.stdin.write(img)) await new Promise(r => ff.stdin.once('drain', r));
  if (i % 150 === 0) console.log(`frame ${i}/${N}`);
}
ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close();
console.log('done');
