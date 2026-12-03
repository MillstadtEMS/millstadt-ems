// Package the two staff entry functions and public artwork without the agency website or its configuration.
import {mkdtemp, mkdir, copyFile, writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import {dirname, join} from "node:path";
import {fileURLToPath} from "node:url";
import {build} from "esbuild";

const folder = dirname(fileURLToPath(import.meta.url));
const output = await mkdtemp(join(tmpdir(), "flux911-domain-site-"));
await mkdir(join(output,"api"));
await mkdir(join(output,"images"));
await Promise.all([
  copyFile(join(folder,"../public/images/ten-eight-by-kelari-night.png"), join(output,"images/ten-eight-by-kelari-night.png")),
  ...["vercel.json","index.html","robots.txt"].map(name=>copyFile(join(folder,name),join(output,name))),
  writeFile(join(output,"package.json"),JSON.stringify({private:true,type:"module",engines:{node:"24.x"}})),
]);
for (const name of ["staff","dispatch"]) {
  await build({
    stdin: {
      contents: `import {serveEntry} from "./entry.ts"; export default {fetch: request => serveEntry(request, ${name === "dispatch"})};`,
      resolveDir:folder,
    },
    platform:"node",format:"esm",target:"node24",bundle:true,
    outfile:join(output,"api",name+".js"),
  });
}
console.log(output);
