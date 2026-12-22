// Run with --write to regenerate the separate DEV home-screen icons.
// Keep the public lineup intact. The private launcher has a gold DEV tab
// inside the rounded home-screen mask so crews can distinguish the two.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFile,writeFile} from "node:fs/promises";
import sharp from "sharp";

const asset=name=>new URL("../public/"+name,import.meta.url);
const publicIcon=size=>asset("games/street-shift/street-shift-"+size+".png");
const master=await readFile(publicIcon(512));
assert.equal(createHash("sha256").update(master).digest("hex"),
  "997631bfee7948f665f6ca556da50f4bad2b227d247dd70c607058a7d8dafcdc",
  "Check the approved District 39 artwork before updating DEV");
const manifest=JSON.parse(await readFile(asset("district-39-dev.webmanifest"),"utf8"));
assert.equal(manifest.start_url,"/dev");
const gate=await readFile(new URL("../app/dev/gate.ts",import.meta.url),"utf8");
// Outlined letterforms keep DEV legible without depending on installed fonts.
const tab=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512">
  <path d="M114 512l26-86h232l26 86z" fill="#071428"/>
  <path d="M124 512l23-78h218l23 78z" fill="#ffcf29"/>
  <g transform="translate(187 447) skewX(-9)" fill="#071428" fill-rule="evenodd">
    <path d="M0 0h31l11 10v26L31 46H0zm13 11v24h12l4-4V15l-4-4z"/>
    <path d="M51 0h39v11H64v6h23v11H64v7h26v11H51z"/>
    <path d="M96 0h14l10 31 10-31h14l-16 46h-16z"/>
  </g>
</svg>`);
for(const size of [180,192,512]){
  const name="district-39-icons/dev-"+size+".png";
  if(size===180)assert(gate.includes("/"+name));
  else assert(manifest.icons.some(i=>i.src==="/"+name && i.sizes===size+"x"+size));
  const badge=await sharp(tab).resize(size,size).png().toBuffer();
  const base=await readFile(publicIcon(size));
  const render=await sharp(base).composite([{input:badge}]).png().toBuffer();
  const target=asset(name);
  if(process.argv.includes("--write")){
    await writeFile(target,await sharp(render).removeAlpha().png({compressionLevel:9}).toBuffer());
  }
  const rgb=input=>sharp(input).removeAlpha().raw().toBuffer();
  const saved=await rgb(await readFile(target));
  assert.equal(saved.length,size*size*3);
  assert(saved.equals(await rgb(render)),name+" needs regeneration");
  const top=Math.floor(.82*size)*size*3;
  assert(saved.subarray(0,top).equals((await rgb(base)).subarray(0,top)));
  assert(!saved.equals(await rgb(base)),"Missing DEV identifier");
}
console.log("PASS all three DEV icons retain the public lineup and a distinct launcher label");
