import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { Script } from "node:vm";
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// These precompiled third-party bundles contain generated decoder code
// and shader strings. Check their exact bytes and JavaScript syntax here.
// Both PDF.js revisions are pinned during the site and game transition.
// First-party source, the service worker and new files still go through ESLint.
function verifyGameScript(path, digests) {
  const bytes = readFileSync(new URL(path, import.meta.url));
  if (!digests.includes(createHash("sha256").update(bytes).digest("hex"))) {
    throw new Error("Unreviewed game library change in " + path);
  }
  if (path.endsWith(".mjs")) {
    execFileSync(process.execPath, ["--check", fileURLToPath(new URL(path, import.meta.url))]);
  } else {
    new Script(bytes.toString("utf8"), { filename: path });
  }
  return path;
}

const packagedGameLibraries = [
  ["models/draco-3b19a36f38adfcdf/draco_decoder.js", ["8625489da79a805f4f2a7d511c3e52d8b4085608a9d2a4d5f4f9de5db0aea04f"]],
  ["models/draco-3b19a36f38adfcdf/draco_wasm_wrapper.js", ["8bb2952d2ba7d67e1414f8df819410cb0434a666be53f671fff75f68843d76f6"]],
  ["models/loader-0e342aea69dd0b10.js", ["0e342aea69dd0b10f35dc94640eda792ff738bd6a46146ba41ef3d6653390563"]],
  ["models/loader-684823bc57fdd876.js", ["684823bc57fdd87603561bb2a4c7457c59818627b6e86f9c1cece143c0f6a91b"]],
  ["protocols/reader.js", ["563c5a64437ecd880b919592571a695db629f084748a850944a93e57fa9d2ea9", "154fb9e4f713992435076b222a8ec588e6d26275e3c27d92cc53f6bae79e63b8"]],
  ["surfaces/basis_transcoder.js", ["8478b5b6d6b74e7d3082b89f6417321d8d1dc0307f2b30d4484bb11b441696a1"]],
].map(([name, digests]) => verifyGameScript("public/games/street-shift/" + name, digests));

// These two generated TV bundles embed Three.js and the district data.
// Check syntax and pin bytes independently of the TV inventory before
// excluding only these generated paths from the ESLint source traversal.
const tvBundles = [
  ["game.js", "78e587532758eda9cc12e0471bf43e7099004344425323a763f9708b87d51d15"],
  ["turns.js", "d7e496fa9023792b1109958f07b77df923c7083c5f444910c6c5ea16d7da7257"],
].map(([name, digest]) => verifyGameScript("public/games/district-39-tv/" + name, [digest]));

// Precompiled Three.js, cannon-es and QR codecs. Keep the bowling game
// itself under the same first-party lint rules as the rest of the arcade.
const bowlingLibraries = [
  ["three.mjs", ["cbf90a2183c08e3e228b59d163a76d411ee3ccd792084f8f6773b6c240fa8648"]],
  ["cannon.mjs", ["7bdf34d9451c41ce89f110038c6b2cb16933c22f4b3e3617954c1a059e6583c2"]],
  ["lan-qr.mjs", ["a37bc3e3d04f9273a323c515f2bb08837080f4f8a0c9847f5f3e27316823e922"]],
].map(([name, digests]) => verifyGameScript("public/games/station-bowl/" + name, digests));

// The Cup ships as one offline script including Three.js. Lint its source
// in components/games/first-response-cup and syntax-check the exact bundle.
const cupBundle = verifyGameScript("public/games/first-response-cup/cup.js", [
  "8c24ed095d8558d218f7024ef2d72d78a8b00b8bb60205621ac8a5ea36f49ed8",
]);

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // This application intentionally loads remote data from effects across
      // its client dashboards. The request resolves asynchronously before any
      // state update, so the compiler rule does not match the established flow.
      "react-hooks/set-state-in-effect": "off",
    },
  },
  {
    files: ["**/*.cjs"],
    rules: {
      "@typescript-eslint/no-require-imports": "off",
    },
  },
  {
    files: ["lib/ems-arcade/sim/**/*.ts"],
    rules: {
      "no-restricted-globals": ["error", ...("window document screen navigator globalThis self performance Date crypto process Intl location localStorage sessionStorage requestAnimationFrame setTimeout setInterval".split(" "))],
      "no-restricted-syntax": ["error",
        { selector: "ImportDeclaration:not([source.value=/^\\.\\/[a-z-]+$/])", message: "Simulation imports must stay in the simulation folder." },
        { selector: "ImportExpression, BinaryExpression[operator='**'], AssignmentExpression[operator='**=']", message: "No dynamic imports or powers in the replay engine." },
        { selector: "Identifier[name='Math']:not(MemberExpression[computed=false][property.name=/^(sqrt|floor|ceil|min|max|imul|abs|round|trunc)$/] > Identifier.object)", message: "Use only exact Math helpers and the aim table." },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    ...packagedGameLibraries,
    ...tvBundles,
    ...bowlingLibraries,
    cupBundle,
    // Generated Three.js and QR bundle. The editable game modules stay under normal linting.
    verifyGameScript("public/games/code-3-rush/play.js", ["8751b73f2739c582c794a9c4971e232bcf6423163a704bc46afc5ac1761b04d5"]),
    // Offline Three.js bundles with recorded arena audio. Lint their source separately.
    verifyGameScript("public/games/code-3-jam/play.js", ["fd2cf84c26295c54262bfe04438968f6f3ecf3fb68a7f8fb2da3d85a01533d86"]),
    verifyGameScript("public/games/code-3-ice/game.js", ["ae2d3e68a44dbba4f181c8876161fa506b1d92cdca0653bd4b9334a5273be4b5"]),
    verifyGameScript("public/games/code-3-blitz/play.js", ["911065954bbc5bc430fab88f72773dde5b53b4643554f0482ff15f5eeab30d0b"]),
    verifyGameScript("public/games/code-3-slugfest/play.js", ["f3266ab8e0068165ce0388c9866967772b7becc91aadb6ae7e58b5ded7019320"]),
    // Golf also generates local preview and cabinet copies beside the editable source.
    "components/games/metro-east-golf/preview/**",
    verifyGameScript("public/games/metro-east-golf/play.js", ["4b12b7329df25e0b9feb3c094b89d45634dd2725ef990974415686f0d6f46a3f"]),
    verifyGameScript("public/games/millstadt-backroads/game.js", ["1b15a531f6d3c1b32bf2709e580789ca654066099247e6cd93aa74d438a4075c"]),
    // Verify the compiled Drone Simulator export without building a lint AST for its embedded Three.js and map data.
    verifyGameScript("public/games/drone-simulator/game.js", ["cdc772b279867692975222047b5e7beea432cf1762d58a371167790e82661b43"]),
    // Default ignores of eslint-config-next:
    ".next/**",
    ".next-*/**",
    ".next-financials-build/**",
    ".next-financials-test/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
