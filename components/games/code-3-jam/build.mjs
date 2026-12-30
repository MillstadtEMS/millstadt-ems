import { build } from 'esbuild';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { Script } from 'node:vm';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { teams, logoName } from './teams.js';
const root = '../../../public/';
const logos = Object.fromEntries(
  teams.map(({ id }) => [id, logoName(id)]).filter(([, name]) => existsSync(root + 'assets/logos/' + name)),
);
const {
  outputFiles: [file],
} = await build({
  entryPoints: ['main.js'],
  bundle: true,
  write: false,
  format: 'iife',
  target: 'es2020',
  minify: true,
  legalComments: 'inline',
  // Keep agency research offline, out of both shipped editions.
  plugins: [
    {
      name: 'team-data',
      setup(b) {
        b.onLoad({ filter: /[\\/]teams\.js$/ }, () => ({
          contents:
            'export const teams=' +
            JSON.stringify(teams.map(({ id, name, abbr, colors }) => ({ id, name, abbr, colors }))),
        }));
      },
    },
  ],
  define: { __LOGOS__: JSON.stringify(logos) },
  footer: {
    js:
      "window.leaveJam=function(){if(window.parent!==window)window.parent.postMessage('district39:exit','*');else location.assign('/games')};\n/*!\n" +
      readFileSync('node_modules/three/LICENSE', 'utf8') +
      '\n*/',
  },
});
new Script(file.text);
assert(!/\b(?:fetch|XMLHttpRequest|WebSocket|sendBeacon)\s*\(|document\.cookie|\/api\//i.test(file.text));
assert(!/speechSynthesis|SpeechSynthesisUtterance/i.test(file.text));
writeFileSync(root + 'games/code-3-jam/play.js', file.text);
console.log(
  'Code 3 Jam',
  file.contents.length,
  createHash('sha256').update(file.text).digest('hex'),
  Object.keys(logos).length + ' local insignia',
);
