#!/usr/bin/env node
// Portable, offline replay into a review-only candidate directory.
// The signed public release and its district packet are not written here.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {
  constants, closeSync, existsSync, mkdirSync, openSync, readFileSync,
  realpathSync, statSync, writeFileSync
} from 'node:fs';
import {basename, dirname, isAbsolute, join, relative, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {Script} from 'node:vm';
import {applyBankRott, productionSha256} from './patches/bank-rott-current-patch.mjs';
import {applyPour, pourPatchMetadata} from './patches/pour-current-patch.mjs';

const expectedCandidateSha256 = '500ae4e1288b455cc736c515af93501fd138a2cd6421c562c46484cbd72a83e6';
const packageRoot = realpathSync(dirname(fileURLToPath(import.meta.url)));
const candidateRoot = join(packageRoot, 'candidate');
const defaultOutput = join(candidateRoot, 'Street-Shift-Combined-Candidate.html');
const sha256 = value => createHash('sha256').update(value).digest('hex');
const inside = (parent, child) => {
  const path = relative(parent, child);
  return path !== '' && path !== '..' && !path.startsWith('..' + sep) && !isAbsolute(path);
};

function usage() {
  console.log('Usage: node replay.mjs <original-public-index.html> [candidate-output.html]');
  console.log('The input must be the pinned production revision. It is read only.');
  console.log('Output must be a new file within this package\'s candidate/ directory.');
  console.log('Default output: ' + defaultOutput);
}

function replay(args) {
  if (args.length === 1 && ['--help', '-h'].includes(args[0])) {
    usage();
    return;
  }
  assert(args.length >= 1 && args.length <= 2,
    'Provide an original public index and, optionally, a new candidate output path. Use --help for usage.');
  const source = realpathSync(resolve(args[0]));
  assert(statSync(source).isFile(), 'The original index must be a regular file.');
  const requestedOutput = args[1] ? resolve(args[1]) : defaultOutput;
  assert(requestedOutput !== source, 'Refusing to overwrite the original index.');
  assert(inside(candidateRoot, requestedOutput),
    'Candidate output must remain inside this package\'s candidate/ directory.');
  assert(!existsSync(requestedOutput), 'Refusing to overwrite an existing output file.');

  const originalBytes = readFileSync(source);
  const originalSha256 = sha256(originalBytes);
  assert.equal(originalSha256, productionSha256, 'Original public index does not match the pinned production revision.');
  assert.equal(productionSha256, pourPatchMetadata.baselineSha256, 'Patch baselines disagree.');
  const original = originalBytes.toString('utf8');
  assert.equal(sha256(original), originalSha256, 'Input must be lossless UTF-8.');
  const candidate = applyPour(applyBankRott(original));
  const candidateSha256 = sha256(candidate);
  assert.equal(candidateSha256, expectedCandidateSha256,
    'Replayed candidate differs from the reviewed combined candidate.');

  const scripts = [...candidate.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)];
  assert.equal(scripts.length, 2, 'Expected the preserved district preload and the combined main script.');
  scripts.forEach((match, i) => {
    assert(!/\bsrc\s*=|\btype\s*=/i.test(match[1]), 'Unexpected external or typed script.');
    new Script(match[2], {filename: 'street-shift-candidate-inline-' + (i + 1) + '.js'});
  });
  assert.equal(sha256(readFileSync(source)), originalSha256, 'Original index changed during replay.');

  // Check canonical parent paths as well as lexical paths so a directory
  // symlink cannot redirect this review output into the public release.
  mkdirSync(dirname(requestedOutput), {recursive: true});
  const parent = realpathSync(dirname(requestedOutput));
  assert(parent === candidateRoot || inside(candidateRoot, parent),
    'Candidate parent resolves outside the package candidate/ directory.');
  const output = join(parent, basename(requestedOutput));
  assert(output !== source, 'Refusing to overwrite the original index.');
  const descriptor = openSync(output, constants.O_WRONLY | constants.O_CREAT | constants.O_EXCL, 0o644);
  try {
    writeFileSync(descriptor, candidate, 'utf8');
  } finally {
    closeSync(descriptor);
  }
  assert.equal(sha256(readFileSync(output)), expectedCandidateSha256, 'Written candidate hash differs.');
  console.log(JSON.stringify({
    status: 'unsigned-review-candidate',
    sourceSha256: originalSha256,
    output,
    sha256: candidateSha256,
    bytes: Buffer.byteLength(candidate),
    inlineScriptsChecked: scripts.length
  }, null, 2));
}

try {
  replay(process.argv.slice(2));
} catch (error) {
  console.error('Replay stopped: ' + error.message);
  process.exitCode = 1;
}
