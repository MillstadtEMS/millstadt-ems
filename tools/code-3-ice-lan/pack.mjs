// Build an offline-ready host, without traversing the website or any user folders.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { zipSync } from 'fflate';
import { assets } from './server.mjs';

const wsFiles = [
  'LICENSE', 'package.json', 'index.js', 'wrapper.mjs',
  'lib/buffer-util.js', 'lib/constants.js', 'lib/event-target.js', 'lib/extension.js',
  'lib/limiter.js', 'lib/permessage-deflate.js', 'lib/receiver.js', 'lib/sender.js',
  'lib/stream.js', 'lib/subprotocol.js', 'lib/validation.js',
  'lib/websocket-server.js', 'lib/websocket.js'
];

export function pack(root) {
  const files = {};
  const add = (name, body, mode = 0o644) => {
    files['Code-3-Ice/' + name] = [body, { os: 3, attrs: (0o100000 | mode) << 16 }];
  };
  for (const [path, body] of assets(root)) {
    const folder = path.startsWith('/assets/') ? 'public' : 'public/games/code-3-ice';
    add(folder + path, body);
  }
  const tool = 'tools/code-3-ice-lan/';
  const read = name => readFileSync(resolve(import.meta.dirname, name));
  add(tool + 'server.mjs', read('server.mjs'));
  for (const name of wsFiles) {
    const path = 'node_modules/ws/' + name;
    add(tool + path, read(path));
  }
  add('README.txt', read('README.md'));
  add('Start-Mac.command', read('Start-Mac.command'), 0o755);
  add('Start-Windows.cmd', Buffer.from(read('Start-Windows.cmd').toString().replace(/\r?\n/g, '\r\n')));
  // Normalize timestamps so generation on different machines produces the same archive.
  return zipSync(files, { level: 9, mtime: new Date(2026, 0, 1) });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = resolve(import.meta.dirname, '../../public');
  const filename = process.argv[2] || resolve(root, 'games/code-3-ice/lan-host.zip');
  const zip = pack(root);
  writeFileSync(filename, zip);
  console.log('Built', filename, '(' + zip.length + ' bytes)');
}
