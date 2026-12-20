import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Script} from 'node:vm';
import assert from 'node:assert/strict';

// Pure, narrow HTML transformation for review. Importing reads immutable source
// assets once; applyPour neither reads nor writes files and performs no network,
// signing, publication, worker, release-manifest or authentication operation.
const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const sha256 = text => createHash('sha256').update(text).digest('hex');
const exterior = read('../pour/pour-exterior.bundle.js');
const interior = read('../pour/pour-interior.bundle.js');
const adapter = read('./pour-current-host-adapter.js');
assert.equal(sha256(exterior), 'ff727adb35d63bca2dbc43f865db94d5f33e5a663a4257d843c809237bbf56b9');
assert.equal(sha256(interior), '994c66f1ba0193c29987834662cfaf3b51c70ece0d01ac55cd877f14c7b69785');
assert(![exterior, interior, adapter].some(code => /<\/script/i.test(code)));

export const pourPatchMetadata = Object.freeze({
  baselineSha256: '1df991805351415e49b8bcee86b84cb84716e2fe69eae6b1568ba4d47e0ff8d9',
  baselineBytes: 5917400,
  districtFile: 'district-22755f43edfeb2e4.bin',
  districtBytes: 5817365,
  districtSha256: '22755f43edfeb2e44c129d8594755b0766f11f580f5781390a8b282526e1b455',
  exteriorSha256: sha256(exterior),
  interiorSha256: sha256(interior),
  adapterSha256: sha256(adapter),
  bindings: Object.freeze({
    map: 'Hn', scene: 'Ro', town: 'Uee', storefronts: 'lfe', fuel: 'Uce',
    openGround: 'j3', walker: 'Xt', game: 'mn', state: 'Pt', controls: 'tn',
    frame: 'P6e', previousFrame: 'Y6', renderClock: 'J6'
  }),
  status: 'Unsigned review transformation; publish only through the existing authorized release process'
});

function once(text, anchor, replacement) {
  assert.equal(text.split(anchor).length - 1, 1, 'Expected unique current anchor: ' + anchor.slice(0, 160));
  return text.replace(anchor, () => replacement);
}

/**
 * Apply the reviewed Pour exterior and interior to the traced current revision.
 * The caller verifies baselineSha256 before composing other bank/Rott patches.
 * Exact per-hook anchors allow those independent patches to compose without an
 * entire-document hash check against an intermediate already-modified string.
 */
export function applyPour(input) {
  assert.equal(typeof input, 'string');
  assert(!input.includes('var __PourExterior='), 'Pour exterior already injected');
  assert(!/var\s+pourApp\s*=/.test(input), 'Pour host adapter already injected');
  const bootstrap = input.match(/<script data-district>[\s\S]*?<\/script>/)?.[0];
  assert(bootstrap, 'Current district preload script is required');
  const packetStart = input.indexOf('let __streetPacket;');
  const definitionsStart = input.indexOf('var $D$=');
  assert(packetStart > 0 && definitionsStart > packetStart, 'Current district load boundary is required');
  const packetPrelude = input.slice(packetStart, definitionsStart);
  const sri = "integrity:'sha256-InVfQ+3+suRMEp2FlHVbB2bxH1gPV4E5CosoJSbhtFU=',mode:'cors',redirect:'error'";
  assert(input.includes(sri) && packetPrelude.includes('__streetPacket.length!==5817365'));
  const originalSriCount = input.split(sri).length - 1;

  let html = once(input, 'var $D$=', exterior + '\n' + interior + '\nvar $D$=');
  const siteStart = 'rIe={name:"Pour Decisions"';
  assert.equal(html.split(siteStart).length - 1, 1, 'Current Pour site must be unique');
  const at = html.indexOf(siteStart), end = html.indexOf(',iIe=', at);
  assert(end > at, 'Current post-office boundary must follow Pour site');
  const oldSite = html.slice(at, end);
  assert.equal(sha256(oldSite), 'ad715bf802a2ec985e9823d3f3c0fc91b64e5b135f868484a89e74b6cda43b85', 'Unexpected current Pour site body');
  const site = 'rIe={name:"Pour Decisions",previewPart:0,address:"15 N Jefferson St",street:"N Jefferson St",x:-20.18,z:-61.57,aliases:"wine spirits cigars",parts:[{id:1183,front:"N",shape:"side",height:5.38,rise:3.62,shell:!1},{id:2169,front:"E",shape:"gable",height:3.01,rise:3.47,shell:!1}],draw:__PourExterior.drawSite}';
  html = once(html, oldSite, site);
  html = once(html, 'bins:[[-27.6,-44.85,1.72,1.49,1.95]]', 'bins:[]');
  html = once(html,
    'for(let h=0;h<=12;h++){if(h===4)continue;let p=-37.45+2.43*h;d([[p-.51,-45.49],[p+.51,-45.49]],.29,.142,13288631)}',
    '');
  html = once(html, 'var xe=t=>document.getElementById(t)',
    'Hn.streetFurniture.push(...__PourExterior.obstacles);var xe=t=>document.getElementById(t)');

  const initialized = 'p6e=u1?.signal;var Mnn=cee(window,()=>{fo(),tn.reset(),xc.stop(),nn()});';
  html = once(html, initialized + 'function P6e(t){', initialized + '\n' + adapter + '\nfunction P6e(t){');
  const frame = 'function P6e(t){if(requestAnimationFrame(P6e),wq.active()){Y6=t,document.hidden||wq.poll();return}';
  html = once(html, frame, frame + 'if(pourApp?.active){Y6=t;pourApp.frame(t,qs&&!document.hidden);return}pourApp?.updateOutside();');
  html = once(html, 'if(Vn.active)return;let e=t.key.toLowerCase();',
    'if(Vn.active||pourApp?.active)return;let e=t.key.toLowerCase();');
  html = once(html, 'if(e==="e"&&!t.repeat&&(UF(t.isTrusted?"keyboard":null)||Sn.interact())){t.preventDefault();return}',
    'if(e==="e"&&!t.repeat&&(pourApp?.tryEnter()||UF(t.isTrusted?"keyboard":null)||Sn.interact())){t.preventDefault();return}');
  html = once(html, 'if(i.view&&(UF("pad")||Sn.interact())){tn.reset();return}',
    'if(i.view&&(pourApp?.tryEnter()||UF("pad")||Sn.interact())){tn.reset();return}');
  const busy = 'paused:()=>wq.active()||Te.open||!qs||document.hidden||Vn.active||Sn.inside||zr.active||QC.active||e4.active||!!xe("d39-scope")?.open';
  html = once(html, busy, busy + '||!!pourApp?.active');

  // The packet preload, authenticated fetch parameters, byte-length gate, and
  // failure/retry path are unchanged. This does not make a signed release.
  assert(html.includes(bootstrap), 'District preload script changed');
  assert(html.includes(packetPrelude), 'District validation prelude changed');
  assert.equal(html.split(sri).length - 1, originalSriCount, 'District integrity options changed');
  const main = html.match(/<script>([\s\S]+?)<\/script>/)?.[1];
  assert(main, 'Compiled main script missing');
  new Script(main, {filename: 'street-shift-pour-review.js'});
  return html;
}
