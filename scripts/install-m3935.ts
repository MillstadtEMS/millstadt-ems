// Local preparation only. No database, remote storage, public assets or API writes.
import { dirname, join, resolve, sep } from "node:path";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { digest, files, loadRelease, parseSheet, viewerFiles, viewerPNG, privateRoot, readPrivate } from "../lib/inventory/m3935-files";

async function install() {
  const [source, mode] = process.argv.slice(2);
  if (!source || (mode && mode !== "--compact" && mode !== "--web") || process.argv.length > 4)
    throw Error("Use node --import tsx scripts/install-m3935.ts /absolute/path/M3935/checklist [--compact | --web]");
  const input = realpathSync(source);
  const viewer = realpathSync(join(input, "..", "viewer"));
  const sums = readFileSync(join(input, "..", "verification", "SHA256SUMS.txt"),"utf8");
  const approved = new Map<string,string>();
  for (const line of sums.split(/\r?\n/)) {
    const [, hash, file] = /^([a-f0-9]{64})  (.+)$/.exec(line) || [];
    if (file && (viewerFiles.has(file) || viewerPNG.test(file) || file === "three-LICENSE")) {
      if (approved.has(file)) throw Error("Duplicate private viewer resource.");
      approved.set(file,hash);
    }
  }
  const dest = privateRoot();
  if (existsSync(dest)) throw Error("Install into a fresh private directory. Keep previous versions separate.");
  const parent = dirname(dest);
  mkdirSync(parent,{recursive:true,mode:0o700});
  if (realpathSync(parent) !== parent || dest.startsWith(resolve("public")+sep))
    throw Error("The private directory must use its canonical path outside public.");
  const staging = mkdtempSync(join(parent,".m3935-"));
  try {
    const manifest: Record<string,string> = {};
    const originals: Record<string,string> = {};
    let total = 0;
    function save(name:string, bytes:Buffer) {
      const output = join(staging,name);
      mkdirSync(dirname(output),{recursive:true,mode:0o700});
      writeFileSync(output,bytes,{flag:"wx",mode:0o600});
      manifest[name]=digest(bytes);
      total += bytes.length;
    }
    for (const name of files.keys()) save(name,readPrivate(input,name));
    const sheet = parseSheet(readPrivate(staging,"checklist.json"));
    for (const name of sheet.photos) if (!approved.has(name)) throw Error("Unverified sheet photo.");
    let inspectionGuide = false;
    const sharp = (await import("sharp")).default;
    const preview=(bytes:Buffer,limit:number)=>sharp(bytes).resize({width:limit,height:limit,fit:"inside",withoutEnlargement:true})
        .webp({quality:85,effort:3}).toBuffer();
    for (const name of viewerFiles.keys()) {
      let bytes = readPrivate(viewer,name);
      if (digest(bytes) !== approved.get(name)) throw Error("Viewer has not passed source verification.");
      if (name === "app.js") {
        // Offline textures duplicate photos. On the private website they can be
        // fetched through the same authenticated image route as the other PNGs.
        if (mode === "--web") {
          let code = bytes.toString("utf8");
          const data = join(input,"..","source","data");
          for(const f of ["file-textures","embedded-crops"]){
            const entries = JSON.parse(readPrivate(realpathSync(data),f+".json").toString()) as Record<string,string>;
            for(const [key,url] of Object.entries(entries)){
              if(!code.includes(url) || !/^data:image\/(?:webp|png);base64,/.test(url))throw Error("Mismatched embedded asset.");
              let target=key;
              if(f==="embedded-crops"){
                if(!/^photo-evidence\/\d+\.png$/.test(key))throw Error("Invalid embedded crop.");
                target="details/evidence-"+key.split("/")[1];
                const b=Buffer.from(url.split(",")[1],"base64");
                originals[target]=digest(b);
                save(target,await preview(b,1500));
              } else if(!viewerPNG.test(key)||!approved.has(key)) throw Error("Unverified texture.");
              code=code.replaceAll(url,target);
            }
          }
          bytes=Buffer.from(code);
          if(bytes.length>3*1024**2)throw Error("Check for unexpected large embedded assets.");
        }
        inspectionGuide = bytes.includes("locate-") && bytes.includes("illinois") && bytes.includes("swil");
      }
      save("viewer/"+name,bytes);
    }
    // Keep the renderer's license next to the distribution, outside the served file list.
    const license = readPrivate(viewer,"three-LICENSE");
    if (digest(license) !== approved.get("three-LICENSE")) throw Error("Unverified renderer license.");
    writeFileSync(join(staging,"viewer","three-LICENSE"),license,{flag:"wx",mode:0o600});
    for (const name of approved.keys()) {
      if (!viewerPNG.test(name)) continue;
      let bytes = readPrivate(viewer,name);
      originals[name] = digest(bytes);
      if (originals[name] !== approved.get(name) || bytes.subarray(0,8).toString("hex") !== "89504e470d0a1a0a")
        throw Error("Referenced PNG has not passed source verification.");
      if (mode === "--web") {
        const limit=name.startsWith("index/")?260:name.startsWith("photos/")?1500:name.startsWith("frames/")?1050:name.startsWith("details/scene-")?1230:800;
        bytes=await preview(bytes,limit);
      } else if (mode === "--compact") {
        bytes = await sharp(bytes).resize({width:800,height:800,fit:"inside",withoutEnlargement:true})
          .png({compressionLevel:7}).toBuffer();
      }
      save(name,bytes);
    }
    writeFileSync(join(staging,"manifest.json"),JSON.stringify({schema:1,unit:"M3935",
      version:sheet.version,compact:!!mode,preview:mode==="--web"?"webp":"png",inspectionGuide,files:manifest,originals}),{mode:0o600});
    const installed = loadRelease(staging);
    for (const name of Object.keys(manifest)) {
      if (!installed.asset(viewerPNG.test(name) ? "viewer/"+name : name)) throw Error("Missing asset.");
    }
    renameSync(staging,dest);
    console.log("M3935",sheet.version,sheet.catalog.size,"entries,",Object.keys(originals).length,"verified viewer PNGs,",total,"bytes.",mode||"Original pixels.");
  } finally { rmSync(staging,{recursive:true,force:true}); }
}
install().catch(error => { console.error(error.message); process.exitCode=1; });
