import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
import { Script } from 'node:vm';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
const licenses = ['three/LICENSE', 'qrcode/license', 'jsqr/LICENSE', 'dijkstrajs/LICENSE.md']
  .map((file) => file + '\n' + readFileSync('node_modules/' + file, 'utf8'))
  .join('\n');
const { outputFiles } = await build({
  entryPoints: ['main.js'],
  bundle: true,
  write: false,
  format: 'iife',
  target: 'es2020',
  minify: true,
  loader: { '.png': 'dataurl' },
  legalComments: 'inline',
  footer: {
    js:
      "window.leaveCodeThree=function(){if(window.parent!==window)window.parent.postMessage('district39:exit','*');else location.assign('/games')};\n/*!\n" +
      licenses +
      '\n*/',
  },
});
const script = outputFiles[0].text;
new Script(script);
assert(!/\b(?:fetch|WebSocket|XMLHttpRequest|sendBeacon)\s*\(|\/api\//.test(script));
writeFileSync('../../../public/games/code-3-rush/play.js', script);
console.log('Code 3 Rush', createHash('sha256').update(script).digest('hex'));
