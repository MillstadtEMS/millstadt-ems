// Run against a trusted Street Shift / District 39 web build, using Node 20+.
// No browser, dependencies, network connection, or changes to the game are required.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { runInNewContext } from 'node:vm';

const usage = 'Usage: node test-trigger-bindings.mjs [path/to/public/games/street-shift/index.html]';
const defaultGame = 'public/games/street-shift/index.html';

// Web releases bundle the input reader into the game. Locate its declarations
// using the persistent binding and interface keys, not generated variable names.
function findReader(html) {
  const defaults = /\b(?:var|let|const)\s+[$\w]+\s*=\s*Object\.freeze\(\s*\{([^{}]{1,1500})\}\s*\)/g;
  const anchors = [...html.matchAll(defaults)].filter(([, fields]) =>
    ['steer', 'gas', 'reverse', 'pause', 'reset', 'handbrake'].every(key =>
      new RegExp('(?:^|,)\\s*' + key + '\\s*:').test(fields)));
  if (anchors.length !== 1) throw Error('Could not identify one controller binding table');
  const declarations = html.slice(anchors[0].index);
  const apiReturn = /\breturn\s*\{([^{};]{1,250})\}\s*;?\s*\}/g;
  function isReaderApi(fields) {
    const keys = fields.split(',').map(field => field.split(':')[0].trim());
    return ['read', 'disarm', 'reset'].every(key => keys.includes(key));
  }
  // Only consider the module immediately following the default bindings.
  const readerEnd = [...declarations.slice(0, 64 * 1024).matchAll(apiReturn)]
    .find(([, fields]) => isReaderApi(fields));
  if (!readerEnd) throw Error('Could not locate the input reader API in this build');

  const context = Object.create(null);
  runInNewContext(declarations.slice(0, readerEnd.index + readerEnd[0].length), context, {timeout: 1500});
  const readers = Object.values(context).filter(value =>
    typeof value === 'function' && [...String(value).matchAll(apiReturn)]
      .some(([, fields]) => isReaderApi(fields)));
  if (readers.length !== 1) throw Error('Could not identify one controller reader factory');
  return readers[0];
}

function fixture(createReader, mapping) {
  const reader = createReader();
  const pad = {
    id: 'Xbox test controller', index: 0, connected: true, mapping: 'standard',
    axes: [0, 0, 0, 0], buttons: Array.from({length: 17}, () => ({pressed: false, value: 0})),
  };
  function poll() { return reader.read([pad], mapping); }
  if (!poll().ready) throw Error('The neutral controller did not arm');
  return { poll, press(index, value) {
    pad.buttons[index] = {value, pressed: value >= 0.5};
    return poll();
  }};
}

function replay(createReader) {
  const results = [];
  const cases = [
    ['factory defaults', {}],
    ['saved overlaps', {pause: 7, reset: 6}],
  ];
  for (const [name, mapping] of cases) {
    for (const [label, button, pedal, other] of [['RT/R2', 7, 'gas', 'reverse'], ['LT/L2', 6, 'reverse', 'gas']]) {
      const input = fixture(createReader, mapping);
      const problems = new Set();
      const pressed = input.press(button, 0.7);
      const frames = [pressed, ...Array.from({length: 59}, () => input.poll())];
      for (const frame of frames) {
        if (!(frame[pedal] > 0 && frame[pedal] < 1) || frame[other] !== 0) problems.add('incorrect analog input');
        if (frame.pause) problems.add('pause fired');
        if (frame.reset) problems.add('reset fired');
      }
      if (input.press(button, 0)[pedal] !== 0) problems.add('pedal remained active on release');
      results.push([name + ' ' + label, [...problems]]);
    }
  }
  // If the player moves the pedals elsewhere, buttons 7 and 6 remain free
  // for intentional reset/pause bindings. Reserving both forever is a regression.
  const custom = fixture(createReader, {gas: 3, reverse: 2, help: null, view: null, reset: 7, pause: 6});
  for (const [button, expected] of [[3, 'gas'], [2, 'reverse'], [7, 'reset'], [6, 'pause']]) {
    const frame = custom.press(button, 1);
    const problems = ['gas', 'reverse', 'reset', 'pause'].filter(action =>
      Boolean(frame[action]) !== (action === expected));
    results.push(['custom button ' + button + ' → ' + expected, problems.map(action => 'incorrect ' + action)]);
    custom.press(button, 0);
  }
  return results;
}

if (process.argv.includes('--help')) {
  console.log(usage);
} else if (process.argv.length > 3) {
  console.error(usage);
  process.exitCode = 2;
} else {
  try {
    const bytes = readFileSync(process.argv[2] ?? defaultGame);
    console.log('Game SHA-256 ' + createHash('sha256').update(bytes).digest('hex'));
    const results = replay(findReader(bytes.toString('utf8')));
    for (const [label, problems] of results) {
      console.log(problems.length ? 'FAIL ' + label + ' — ' + problems.join(', ') : 'PASS ' + label);
    }
    if (results.some(([, problems]) => problems.length)) process.exitCode = 1;
  } catch (error) {
    console.error('Replay could not run: ' + error.message);
    process.exitCode = 2;
  }
}
