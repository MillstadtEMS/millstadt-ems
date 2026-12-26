import { realpathSync } from "node:fs";
import { neon } from "@neondatabase/serverless";
import { inspect,publish } from "./m3935-release";

async function run(){
  const [folder,mode,approved,expected="none"]=process.argv.slice(2);
  if(!folder || (mode&&mode!=="--publish") || process.argv.length>6)
    throw Error("Use node --import tsx scripts/publish-m3935.ts /path/to/release [--publish SHA256 [OLD_SHA256]]");
  const pack=inspect(realpathSync(folder));
  console.log("M3935",pack.version,pack.bundle,pack.rows.length,"files",pack.bytesTotal,"bytes. Largest",pack.largest);
  if(!mode)return;
  if(pack.bundle!==approved)throw Error("Release checksum mismatch.");
  if(!process.env.DATABASE_URL)throw Error("Missing production environment.");
  const db=neon(process.env.DATABASE_URL);
  console.log(await publish(pack,(q,v)=>db.query(q,v),expected));
}
// Never emit credentials, SQL parameters or private material in CI.
run().catch(error=>{
  const message=error instanceof Error ? error.message : "";
  console.error(/^(Use node|Missing production|Release checksum|A different release|Checklist changed|A concurrent|Uploaded release|Prepare and verify)/.test(message)?message:
    "M3935 publication failed. Check permissions, connection and migration status privately.");
  process.exitCode=1;
});
