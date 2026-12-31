import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import { mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import assert from 'node:assert/strict';
process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const out = resolve(process.argv[2] || '../../../public/games/millstadt-backroads');
mkdirSync(out, { recursive: true });
const read = (f) => readFileSync(f, 'utf8');
const fonts = ['@fontsource/anton', '@fontsource/barlow'];
const font = (i, t) => readFileSync('node_modules/' + fonts[i] + '/files/' + t + '.woff2').toString('base64');
const css = read('style.css')
  .replace('ANTON', font(0, 'anton-latin-400-normal'))
  .replace('BARLOW', font(1, 'barlow-latin-700-normal'));
const notices = ['three', ...fonts].map((p) => read('node_modules/' + p + '/LICENSE')).join('\n');
const result = await build({
  absWorkingDir: process.cwd(),
  tsconfigRaw: {},
  entryPoints: ['main.js'],
  bundle: true,
  write: false,
  format: 'iife',
  target: 'es2020',
  minify: true,
  legalComments: 'inline',
  loader: { '.mbz': 'binary', '.mp3': 'binary' },
});
const script = result.outputFiles[0].text;
assert(
  !/\b(?:fetch|XMLHttpRequest|WebSocket|sendBeacon|window\.open|importScripts)\s*\(|\/api\//i.test(script),
  'Network function in game bundle',
);
writeFileSync(join(out, 'game.js'), script);
writeFileSync(join(out, 'style.css'), css + '\n/*\n' + notices + '\n*/\n');
copyFileSync('index.html', join(out, 'index.html'));
console.log('Built', script.length, 'bytes in', out);
