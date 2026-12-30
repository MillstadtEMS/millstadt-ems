import { build } from "esbuild";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
const root = new URL("../../../public/", import.meta.url);
const {
  outputFiles: [chunk],
} = await build({
  entryPoints: [fileURLToPath(new URL("main.js", import.meta.url))],
  bundle: true,
  write: false,
  format: "iife",
  target: "es2020",
  minify: true,
  legalComments: "none",
});
// Strip trailing indentation from the embedded Three.js shaders.
let code = chunk.text.replace(/[ \t]+$/gm, "");
for (const [path, mime] of [
  ["images/millstadt-ems/logo.png", "png"],
  ["games/siren-run/decals.webp", "webp"],
]) {
  if (!code.includes("/" + path)) throw Error("Review Redline art paths");
  code = code.replace(
    "/" + path,
    "data:image/" + mime + ";base64," + (await readFile(new URL(path, root))).toString("base64"),
  );
}
await writeFile(
  new URL("games/first-response-cup/cup.js", root),
  "/*! First Response Cup · Three.js MIT license in three-LICENSE.txt */\n" + code,
);
