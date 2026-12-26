import { readFileSync } from "node:fs";
import { join } from "node:path";
import { digest, files, loadRelease, readPrivate, viewerFiles, viewerPNG } from "../lib/inventory/m3935-files";

type Query = (query:string, parameters?:unknown[]) => Promise<Record<string, unknown>[]>;
type Row = {resource:string; hash:string; sheet:boolean; data:string};
const id = /^[a-f0-9]{64}$/;
const fail = (reason:string):never => { throw new Error(reason); };

// Only the private installer output is acceptable. Do not follow symlinks,
// collect arbitrary files, or import source, patient or personal material.
export function inspect(root:string) {
  const bytes=readPrivate(root,"manifest.json");
  const bundle=digest(bytes);
  const m=JSON.parse(bytes.toString("utf8"));
  const release=loadRelease(root);
  if(!release.viewerAvailable || !release.inspectionGuide || m.preview!=="webp" || m.version!==release.version)
    fail("Prepare and verify the private --web installation first.");
  const rows:Row[]=[];
  let bytesTotal=0,largest=0;
  for(const resource of Object.keys(m.files).sort()) {
    const photo=viewerPNG.test(resource);
    const sheet=files.has(resource)||release.photos.has(resource);
    if(!photo && !files.has(resource) && !(resource.startsWith("viewer/")&&viewerFiles.has(resource.slice(7))))
      fail("Unexpected file in private bundle.");
    const b=release.asset(photo?"viewer/"+resource:resource);
    if(!b || b.length>3*1024**2 || (photo&&(
      b.subarray(0,4).toString()!=="RIFF" || b.subarray(8,12).toString()!=="WEBP" || !id.test(m.originals[resource]))))
      throw Error("Missing or invalid web asset.");
    bytesTotal+=b.length;
    largest=Math.max(largest,b.length);
    rows.push({resource,hash:digest(b),sheet,data:b.toString("base64")});
  }
  for(const f of [...files.keys(),...release.photos]){
    if(!m.files[f])fail("Missing checklist asset.");
  }
  if(!m.files["details/evidence-3871.png"] || Object.keys(m.originals).some(k=>!m.files[k]))
    fail("Missing source mapping.");
  return {bundle,rows,version:release.version,hash:release.hash,bytesTotal,largest};
}

export async function publish(pack:ReturnType<typeof inspect>,query:Query,expected:string) {
  if(expected!=="none"&&!id.test(expected))fail("Expected the current bundle SHA-256 or none.");
  // This additive migration contains only CREATE IF NOT EXISTS statements.
  const schema=readFileSync(join(process.cwd(),"lib/inventory/m3935.sql"),"utf8").replace(/^\s*--.*$/gm,"");
  for(const statement of schema.split(";").map(s=>s.trim()).filter(Boolean)){
    if(!/^CREATE (TABLE|INDEX) IF NOT EXISTS lounge_m3935_/i.test(statement))fail("Unsafe migration.");
    await query(statement);
  }
  const {bundle,rows,version,hash}=pack;
  const [live]=await query("SELECT bundle FROM lounge_m3935_live WHERE unit='M3935'");
  const prev=live?.bundle??"none";
  if(prev!==expected && prev!==bundle)fail("A different release is already live. Stop and compare.");
  const [locked]=await query("SELECT digest FROM lounge_m3935_templates WHERE version=$1",[version]);
  if(locked && locked.digest!==hash)fail("Checklist changed under an existing version.");
  const existing=new Map((await query("SELECT resource, digest FROM lounge_m3935_assets WHERE bundle=$1",[bundle]))
    .map(r=>[r.resource,r.digest]));
  let buffer:Row[]=[],size=0;
  async function flush() {
    if(!buffer.length)return;
    await query(`INSERT INTO lounge_m3935_assets (bundle,resource,digest,sheet,body)
      SELECT $1, resource, hash, sheet, decode(data,'base64')
      FROM jsonb_to_recordset($2::jsonb) AS input(resource text,hash text,sheet boolean,data text)
      ON CONFLICT (bundle,resource) DO NOTHING`,[bundle,JSON.stringify(buffer)]);
    buffer=[];size=0;
  }
  for(const row of rows){
    if(existing.get(row.resource)===row.hash)continue;
    if(size+row.data.length>1300000)await flush();
    buffer.push(row);size+=row.data.length;
  }
  await flush();
  // Recalculate the digest on the database server for every uploaded object.
  // Check path, role and sheet access as well, then publish with a single CAS.
  const checked=await query(`SELECT resource, digest, sheet, encode(sha256(body),'hex') AS actual
    FROM lounge_m3935_assets WHERE bundle=$1 ORDER BY resource`,[bundle]);
  const byPath=new Map(checked.map(r=>[r.resource,r]));
  if(checked.length!==rows.length || rows.some(r=>{
    const remote=byPath.get(r.resource);
    return !remote || r.hash!==remote.digest || r.hash!==remote.actual || r.sheet!==remote.sheet;
  }))fail("Uploaded release did not match the verified manifest.");
  if(prev!==bundle){
    const activated=expected==="none"?
      await query("INSERT INTO lounge_m3935_live (unit,bundle) VALUES ('M3935',$1) ON CONFLICT (unit) DO NOTHING RETURNING bundle",[bundle]):
      await query("UPDATE lounge_m3935_live SET bundle=$1,published_at=CURRENT_TIMESTAMP WHERE unit='M3935' AND bundle=$2 RETURNING bundle",[bundle,expected]);
    if(activated[0]?.bundle!==bundle)fail("A concurrent rollout changed the active version.");
  }
  return {bundle,verified:checked.length,changed:prev!==bundle};
}
