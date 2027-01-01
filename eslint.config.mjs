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
function verifyGameScript(path, digests, { esModule = false } = {}) {
  const bytes = readFileSync(new URL(path, import.meta.url));
  if (!digests.includes(createHash("sha256").update(bytes).digest("hex"))) {
    throw new Error("Unreviewed game library change in " + path);
  }
  if (esModule) {
    execFileSync(process.execPath, ["--input-type=module", "--check"], { input: bytes });
  } else if (path.endsWith(".mjs")) {
    execFileSync(process.execPath, ["--check", fileURLToPath(new URL(path, import.meta.url))]);
  } else {
    new Script(bytes.toString("utf8"), { filename: path });
  }
  return path;
}

// The public release includes compiled offline games with embedded audio,
// graphics and third-party libraries. Pin and syntax-check these exact
// exports. New scripts, the service worker and editable game code stay in ESLint.
const district39Exports = [
  ["activities-0973b69504a21d77.js", ["0973b69504a21d77f297d6a3f345e0d2c24a54e1d99acaf7de411e4e1e01b9f4"]],
  ["catalog-1950-2026-631386ad1a3ee373.js", ["631386ad1a3ee3732633f38749af445f436d03551d51b2de656694ad195b8959"]],
  ["classroom-1d0fee59f44968f7.js", ["1d0fee59f44968f7c6c8b9a9de0091d50355d0915145cc7901fe3957e88fba56"]],
  ["community/arcade/chief-on-duty.js", ["d3c4d2920f4ab22d5867f7123946270a25bbdc2da5d3bb7d08bdee6e804a59ed"]],
  ["community/arcade/code-3-blitz.js", ["8c0b6f971be16dc348850dcc21433add0ac63b3c87530f2a4c6f02d3a55bd4f5"]],
  ["community/arcade/code-3-ice.js", ["64acd41422be4259181ddf0a9e797d78f1b3c386574cdc71d43163ab880756af"]],
  ["community/arcade/code-3-jam.js", ["46e758b216205c32cf57db7f52cf9585af8240b4eb226d2e94f51039044b031c"]],
  ["community/arcade/code-3-knockout.js", ["ddf1213c95f281406124d0f21b0aa8a5211c897a6be25fca53ef8f7fda7778dd"]],
  ["community/arcade/code-3-rush.js", ["b9d82c9a974d58f907d53a9576cc72973820fa74b51f2e465158d928c4aa9d22"]],
  ["community/arcade/code-3-slugfest.js", ["4a112a820a21cc656b5036b14784877804e360d9f3f5da1c5fe3c8eb8c8c497a"]],
  ["community/arcade/drone-simulator.js", ["d4945ded8b9167976954bbda3db6498a74cf54fdb059c5d37198dcb1a0c49e63"]],
  ["community/arcade/epi-route.js", ["e9f519f4d278ff15cb505f2dbd38f0e65de2172046a4a589bf0af1eaf05cbe55"]],
  ["community/arcade/first-responder-pinball.js", ["13f6b560ee1579b227bd621b289a9fbea88cbbeb916354648ec3183d883afef5"]],
  ["community/arcade/first-response-cup.js", ["c7b17218a2e1dc6955301d55c6015c94082cbd83e8f4da65079a88b2e438a1e8"]],
  ["community/arcade/germ-invaders.js", ["db5365ada97b85cd1c011c956b9fbaca0ee7674f3f1d5ccbd944f02cf78ccfe8"]],
  ["community/arcade/kart-rush.js", ["445249e728b6d6f7a3616482b57fa5ca89191548b17aefdd1856053fff4214cc"]],
  ["community/arcade/metro-east-golf.js", ["1302bae3b6f0b96e0e576d7a8702c08bffb97f8a0a057c1e4e528e923a1da2f6"]],
  ["community/arcade/millstadt-backroads.js", ["d0abbb24294cdd8bf26e17ca755e271bba01be24bcb77ada957f4357f6c67d86"]],
  ["community/arcade/responder-sports.js", ["523681c7e3579be3fb94a4faad27803ffbb9b96ed62a39f3608295de7829222e"]],
  ["community/arcade/rig-vault.js", ["19e4f01ac05867115265273f378300e0154232d1754f4d99792c128a901fae88"]],
  ["community/arcade/space-ambulance.js", ["9b620c8ba24cfbdcf0321dae39ab7c15a3efbbb1d1fd1436861bf6d29cca6924"]],
  ["community/arcade/station-bowl.js", ["f881fc7ee7a8fcdb3ec57726c467ce78de5d3a2ccd53c428ed438a067f3f58d0"]],
  ["dispatch-radio.js", ["c457c9c20ce6bf828f119ac79b1018401ceb4da2e70aac3ab30accaad1f07ce1"]],
  ["lead-ii-b96e006aeec81f2a.js", ["b96e006aeec81f2a95c470bd3c2e1b1d74f0055ad0161dd8385a78e3b99b06ac"]],
  ["models/loader-70fe6a9ad1371548.js", ["70fe6a9ad1371548cb93baa771e8535fdf71ce5e62cb960762656118bb473667"]],
  ["radio/receiver-841ba337fd03f2b4.js", ["841ba337fd03f2b4d5c01e99f4bfd6d21c1c4628c8947a3fc35b554f6f586de5"]],
].map(([name, digests]) => verifyGameScript("public/games/street-shift/" + name, digests));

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
    ...district39Exports,
    // The airway simulator embeds the Three.js renderer and exports an ES module.
    verifyGameScript("public/games/street-shift/airway-field.js", ["9a08e3f89fd7a261286ba139ec266098fddb638dc36add80d6554e1fccd2f4a2"], { esModule: true }),
    ...packagedGameLibraries,
    ...tvBundles,
    // The countdown worker bundles Three.js and the winter district model.
    verifyGameScript("public/countdown/snow.js", ["cbe3fab19354ba0d5336ba64c5b85e273725006b88b60d486ebc40dfa4aab731"]),
    ...bowlingLibraries,
    cupBundle,
    // Generated Three.js and QR bundle. The editable game modules stay under normal linting.
    verifyGameScript("public/games/code-3-rush/play.js", ["8751b73f2739c582c794a9c4971e232bcf6423163a704bc46afc5ac1761b04d5"]),
    // Offline Three.js bundles with recorded arena audio. Lint their source separately.
    verifyGameScript("public/games/code-3-jam/play.js", ["fd2cf84c26295c54262bfe04438968f6f3ecf3fb68a7f8fb2da3d85a01533d86"]),
    verifyGameScript("public/games/code-3-ice/game.js", ["ae2d3e68a44dbba4f181c8876161fa506b1d92cdca0653bd4b9334a5273be4b5"]),
    verifyGameScript("public/games/code-3-blitz/play.js", ["911065954bbc5bc430fab88f72773dde5b53b4643554f0482ff15f5eeab30d0b"]),
    verifyGameScript("public/games/code-3-slugfest/play.js", ["f3266ab8e0068165ce0388c9866967772b7becc91aadb6ae7e58b5ded7019320"]),
    // Shared soccer and tennis export with embedded team art, fonts and match audio.
    verifyGameScript("public/games/responder-sports/play.js", ["9244eb2509ffb07f9abdd979b58b7f0eb74db3d9f6263ebca38e7056ab846088"]),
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
