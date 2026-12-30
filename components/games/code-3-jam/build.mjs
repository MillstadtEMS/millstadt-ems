import { build } from 'esbuild';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { Script } from 'node:vm';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { calls } from './crew.js';
import { teams, logoName } from './teams.js';
const bytes = readFileSync('crew.mp3');
const names = calls.filter(([key]) => key === 'teams').map((row) => row[2]);
for (const { name } of teams) assert(names.includes(name), name);
let end = 0;
for (const [, , line, start, length] of calls) {
  assert(start === end && length > 0, line);
  assert.equal(bytes[(start / 4) * 3], 255, line);
  end = start + length;
}
assert.equal(end, (bytes.length / 3) * 4);
const root = '../../../public/';
const logos = Object.fromEntries(
  teams
    .map(({ id }) => [id, logoName(id)])
    .filter(([, name]) => existsSync(root + 'assets/logos/' + name)),
);
const {
  outputFiles: [file],
} = await build({
  entryPoints: ['main.js'],
  bundle: true,
  loader: { '.mp3': 'base64' },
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
  define: {
    __LOGOS__: JSON.stringify(logos),
  },
  footer: {
    js:
      "window.leaveJam=function(){if(window.parent!==window)window.parent.postMessage('district39:exit','*');else location.assign('/games')};\n/*!\n" +
      readFileSync('node_modules/three/LICENSE', 'utf8') +
      '\n*/',
  },
});
new Script(file.text);
assert(!/speechSynthesis|SpeechSynthesisUtterance/i.test(file.text));
assert(
  !/\b(?:fetch|XMLHttpRequest|WebSocket|sendBeacon)\s*\(|document\.cookie|\/api\//i.test(file.text),
);
writeFileSync(root + 'games/code-3-jam/play.js', file.text);
console.log(
  'Code 3 Jam',
  file.contents.length,
  createHash('sha256').update(file.text).digest('hex'),
  Object.keys(logos).length + ' local insignia',
);
