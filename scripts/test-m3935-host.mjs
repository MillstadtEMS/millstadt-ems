import assert from "node:assert/strict";
import {createRequire} from "node:module";
import test from "node:test";
import {inspect,publish} from "./m3935-release.ts";
import {checklist} from "../lib/inventory/m3935.ts";
import {siteAvailability} from "../lib/inventory/m3935-host.ts";
import {m3935Layout} from "../lib/inventory/m3935-layout.ts";
import {privateRoot,digest,viewerPNG} from "../lib/inventory/m3935-files.ts";

delete process.env.DATABASE_URL;
const pack=inspect(privateRoot());
delete process.env.M3935_CHECKLIST_DIR;
const require=createRequire(import.meta.url);
const {PGlite}=require(process.env.M3935_TEST_PGLITE || "@electric-sql/pglite");

test("Private published release, conflict prevention, access, per-file checksums and recovery",async()=>{
  const pg=new PGlite();
  const query=async(s,args=[])=>(await pg.query(s,args)).rows;
  await pg.exec("CREATE TABLE lounge_employees(id text PRIMARY KEY,is_active boolean,must_change_password boolean);INSERT INTO lounge_employees VALUES('actor-a',true,false);");
  let reads=0;
  const db=async(strings,...values)=>{reads++;return query(strings.reduce((s,x,i)=>s+"$"+i+x),values)};
  const employee={id:"actor-a",username:"a",firstName:"Test",lastName:"One",isAdmin:false,isActive:true,mustChangePassword:false};
  const fetchOne=async(name,user=employee)=>checklist(new Request("https://example.invalid/inventory/m3935/"+name),name,{
    identify:async()=>({employee:user,login:user?"test-session":""}),database:()=>db});
  try{
    const installed=await publish(pack,query,"none");
    assert.equal(installed.verified,pack.rows.length);
    assert(installed.changed);
    assert(!(await publish(pack,query,"none")).changed);
    await assert.rejects(()=>publish({...pack,bundle:"f".repeat(64)},query,"none"),/different release/);
    for(const path of ["index.html","session","locator","viewer/index.html","viewer/app.js","viewer/details/evidence-3871.png"]){
      assert.equal((await fetchOne(path,null)).status,403);
      assert.equal((await fetchOne(path,{...employee,username:""})).status,403);
    }
    assert.equal(reads,0);
    assert.deepEqual(await siteAvailability(db),{m3935:true,viewer:true});
    for(const r of pack.rows){
      const resource=(viewerPNG.test(r.resource)?"viewer/":"")+r.resource;
      const calls=reads;
      const res=await fetchOne(resource);
      assert.equal(res.status,200,resource);
      assert.equal(reads-calls,1);
      assert.match(res.headers.get("cache-control"),/private, no-store/);
      let bytes=Buffer.from(await res.arrayBuffer());
      // Reverse the presentation-only changes, then check the complete file hash.
      if(resource.endsWith("style.css")){
        assert.ok(bytes.toString().endsWith(m3935Layout));
        bytes=bytes.subarray(0,bytes.length-Buffer.byteLength(m3935Layout));
      }else if(resource.endsWith("index.html")){
        assert.doesNotMatch(bytes.toString(),/viewport-fit=cover/);
        bytes=Buffer.from(bytes.toString().replace('initial-scale=1"', 'initial-scale=1,viewport-fit=cover"'));
      }
      assert.equal(digest(bytes),r.hash);
      if(viewerPNG.test(r.resource)){
        assert.equal(res.headers.get("content-type"),"image/webp");
        if(!r.sheet)assert.equal((await fetchOne(r.resource)).status,404);
      }
    }
    const refs=await(await fetchOne("locator")).json();
    assert.equal(refs.length,161);
    const session=await(await fetchOne("session")).json();
    assert.equal(session.version,pack.version);
    assert.equal(session.canReview,false);
    assert.equal((await fetchOne("reviews")).status,403);
    for(const f of ["manifest.json","viewer/manifest.json","viewer/checklist.json","viewer/photos/fake.png","../private","viewer/../app.js"])assert.equal((await fetchOne(f)).status,404);
    await query("UPDATE lounge_m3935_assets SET body=decode('bad0','hex') WHERE resource='viewer/app.js'");
    assert.equal((await fetchOne("viewer/app.js")).status,503);
    assert.deepEqual(await siteAvailability(db),{m3935:true,viewer:false});
    await assert.rejects(()=>publish(pack,query,"none"),/did not match/);
    await query("DELETE FROM lounge_m3935_live");
    assert.deepEqual(await siteAvailability(db),{m3935:false,viewer:false});
    console.log("Verified",pack.rows.length,"file digests and single-object queries.");
  }finally{await pg.close();}
});
