import { build } from 'esbuild';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { Script } from 'node:vm';
import assert from 'node:assert/strict';
import { teams } from './teams.js';
const root = '../../../public/';
const logos = teams
  .map((t) => t.logo)
  .filter((x) => /^[a-z0-9-]+\.png$/.test(x) && existsSync(root + 'assets/logos/' + x));
const {
  outputFiles: [out],
} = await build({
  entryPoints: ['main.js'],
  bundle: true,
  loader: { '.mp3': 'base64' },
  format: 'iife',
  target: 'es2020',
  minify: true,
  write: false,
  legalComments: 'inline',
  define: { __LOGOS__: JSON.stringify(logos) },
  footer: {
    js: `window.blitzExit=function(){if(window.parent!==window)window.parent.postMessage('district39:exit','*');else location.assign('/games')};\n/*!\n${readFileSync('node_modules/three/LICENSE', 'utf8')}\n*/`,
  },
});
new Script(out.text);
assert(!/speechSynthesis|SpeechSynthesisUtterance/.test(out.text));
assert(
  !/\b(?:fetch|XMLHttpRequest|WebSocket|sendBeacon)\s*\(|\/api\/|document\.cookie|\b(?:local|session)Storage\b/.test(
    out.text,
  ),
);
writeFileSync(root + 'games/code-3-blitz/play.js', out.text);
console.log(
  'Built',
  out.contents.length,
  'bytes,',
  teams.length,
  'teams,',
  logos.length,
  'local agency decals',
);
