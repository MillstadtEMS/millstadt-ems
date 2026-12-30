/**
 * The drive-by is original Millstadt artwork. Compare the actual rendered cast,
 * its image layers and the registration marks before accepting an asset change.
 * Run with node --import tsx --test scripts/test-drive-by*.ts.
 */
import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  CARTOON_CAB, CHAOS, CHAOS_CAB, CLASSIC, GABBY, GABBY_ROOF, HO_LINES, MYLIE_CHAOS,
  MYLIE_SLEIGH, PROPS, REINDEER, ROOF, VARIANTS, convoySpec, passArt, pickStuckVehicle,
  place, stageVars, type Box,
} from "../components/drive-by/art";
import { choosePass, type Pass } from "../components/drive-by/passes";

const read = (file: string) => readFileSync(file, "utf8");
const css = read("components/drive-by/WinterDriveBy.module.css");
const load = createRequire(import.meta.url);

// Node has no CSS Modules loader. Keep the authored class names available
// to the markup assertions and restore the original handler afterwards.
function loadConvoy() {
  const previous = load.extensions[".css"];
  load.extensions[".css"] = (module, file) => {
    module.exports = Object.fromEntries(Array.from(read(file).matchAll(/\.([a-zA-Z][\w-]*)/g), ([, name]) => [name, name]));
  };
  try {
    const { default: Convoy } = load("../components/drive-by/WinterConvoy.tsx") as typeof import("../components/drive-by/WinterConvoy");
    return Convoy;
  } finally {
    if (previous) load.extensions[".css"] = previous;
    else delete load.extensions[".css"];
  }
}

const Convoy = loadConvoy();
function render(pass: Pass, snow = 0, knock = false) {
  const html = renderToStaticMarkup(createElement(Convoy, {
    pass, convoyRef: { current: null }, ambulanceRef: { current: null },
    sleighRef: { current: null }, snowRef: { current: null }, onFinish() {},
    drive: {
      stuck: snow === 5 && pass.variant !== "reindeer", freed: false, reaction: false, paused: false,
      bury: snow / 5, buried: snow * 2, stage: snow, truckHits: snow * 2,
      followerStage: snow, followerHits: snow * 2, santaStage: snow, ho: snow ? 3 : 0,
      gabbyKnocks: knock ? 1 : 0, onGabbyBack() {}, onReactionEnd() {},
    },
  }));
  // Ignore React's preload tags when checking painter order.
  return html.slice(html.indexOf('<div class="convoy"'));
}

// SHA-256 over each sorted collection of path + NUL + original bytes.
// All nine collections are unchanged between 40be579 and e294b77.
const originals = {
  "millstadt-ems/cartoon-ambo.png": "68ce9181059344814c4ce4c4d48168ed9de962cb52e0616c5d87b44151071e9e",
  "winter/sleigh.webp": "4f3c0a476abad7bea5afcaf39b52a0c746316868e1e7ba6c22a6e5ed976d7625",
  "winter/driveby": "f593a5449938d1c8b194c70c236d0ff163cf4a79d74faa9c8e70f60ec5598c4b",
  "winter/kit/ambulance-snow": "12d4efc1a4e1c7819f3d0d5934a43073169731f7cca012f35da6a187435c5a8c",
  "winter/kit/driveby-riders": "ad26bb25442639f65242e3a8f076bddbda0501f8f383ceed413a2f9b7888405f",
  "winter/kit/fire-trucks": "e0acde96196b8196a32960b918269ef93a7af02d6a351f1ae18dd2f7b954e2ba",
  "winter/kit/police-truck": "5a40a52c4bf54b24a26a0d0626a5530e30f0402e0956ad61656ad8cd1601d5e9",
  "winter/kit/santa-naughty-list": "0ce329f9b1d9933546253fc76d403193cf05323f7b51f69bcb5405e8c4c89074",
  "winter/fleet/beacons": "c8961655bd6a88d2b9cbc42cfbfefb4f37d866d2e72cde68169c0a4bb9ced5d7",
};

test("original art, rider sheets, light masks and every painted snow and rescue frame", () => {
  for (const [path, expected] of Object.entries(originals)) {
    const base = "public/images/" + path;
    const files = statSync(base).isDirectory() ? readdirSync(base)
      .filter(name => /\.(?:png|webp)$/i.test(name) && (!path.endsWith("beacons") || name.startsWith("driveby-")))
      .sort().map(name => base + "/" + name) : [base];
    const hash = createHash("sha256");
    for (const name of files) hash.update(name + "\0").update(readFileSync(name));
    assert.equal(hash.digest("hex"), expected, "Review artwork changes with the owner in " + path);
  }
});

function ordered(html: string, ...layers: string[]) {
  let previous = -1;
  for (const item of layers) {
    const next = html.indexOf(item, previous + 1);
    assert.ok(next > previous, "Missing or misplaced " + item);
    previous = next;
  }
}

const previews = ["classic", "chaos", "roof", "roof2", "reindeer", "engine", "ladder"] as const;
for (const pin of previews) {
  test(pin + " selects its actual art, cast, props, lights, hit targets and five drifts", t => {
    const original = Object.getOwnPropertyDescriptor(globalThis, "window");
    const location = { search: "", href: "http://localhost/" };
    Object.defineProperty(globalThis, "window", { configurable: true, value: { location } });
    t.after(() => {
      if (original) Object.defineProperty(globalThis, "window", original);
      else Reflect.deleteProperty(globalThis, "window");
    });
    for (const seat of ["drive", "sleigh"]) {
      for (const fire of ["engine", "ladder", "none"]) {
        location.search = "?preview=ve&season-preview=winter&driveby-variant=" + pin
          + "&driveby-follower=" + fire + "&driveby-mylie=" + seat;
        const pass = choosePass(1, null, new Set());
        assert.ok(pass);
        const { variant, version, follower, mylie } = pass;
        assert.equal(variant, pin === "roof2" ? "roof" : pin);
        assert.equal(version, pin === "roof2" ? 2 : 1);
        assert.equal(follower, pin === "classic" && fire !== "none" ? fire : undefined);
        assert.equal(mylie, variant === "roof" ? "sleigh" : ["classic", "chaos"].includes(variant) ? seat : undefined);
        const art = passArt(pass);
        for (const src of art) assert.ok(existsSync("public" + src), src);
        const html = render(pass);
        const spec = convoySpec(pass);
        const [x0, y0, x1, y1] = spec.stage;
        assert.ok(html.includes("--ar:" + (x1 - x0) + " / " + (y1 - y0)));
        assert.ok(html.includes('data-variant="' + variant + '"'));
        for (const [, src] of html.matchAll(/<img[^>]* src="([^"]+)"/g)) {
          assert.ok(art.includes(src), "Unprepared layer " + src);
        }
        if (variant === "classic" || variant === "roof") {
          ordered(html, 'class="riderBody"', "winter/sleigh.webp", 'class="wavingHand"', 'data-hit="sleigh"', 'class="towline"');
          assert.equal(html.includes("mylie-sleigh-coffee.webp"), mylie === "sleigh");
          if (mylie === "sleigh") ordered(html, "riderBody", "mylie-sleigh-coffee.webp", "steam", "wavingHand");
        }
        if (variant === "classic") ordered(html, "cartoon-ambo.webp", "snowStages", 'data-hit="truck"');
        if (variant === "classic" || variant === "chaos") {
          const lamps = Array.from(html.matchAll(/data-lens="(red|blue)"/g), m => m[1]);
          const flashes = Array.from(html.matchAll(/data-flash="(red|blue)"/g), m => m[1]);
          assert.deepEqual(lamps, ["red", "blue", "red", "blue", "red", "blue", ...(variant === "chaos" ? ["red"] : [])]);
          assert.deepEqual(flashes, lamps);
          const cab = variant === "classic" ? "cartoon" : "chaos";
          assert.equal(html.includes("mylie-drive-" + cab), seat === "drive");
          if (seat === "drive") ordered(html, "cabWindow", "driverSmile", "driverWave", "driverHand", "cab-glass-" + cab, "snowStages");
        }
        if (variant === "chaos") {
          ordered(html, "rope", "chaos-sleigh.webp", "chaos-legs.webp", 'class="prop"', "chaos-ambulance.webp", "driveby-chaos-red.webp", "snowStages");
          assert.equal(html.includes("mylie-chaos-open.webp"), seat === "sleigh");
          if (seat === "sleigh") ordered(html, "mylie-chaos-open", "mylie-chaos-wink", "mylie-chaos-wave", "chaos-sleigh.webp");
          assert.equal((html.match(/class="prop"/g) ?? []).length, 9);
          assert.deepEqual(PROPS.map(prop => prop.name), ["book1", "book2", "paper1", "hat1", "hat2", "book3", "paper2", "book4", "paper3"]);
        }
        if (variant === "roof") {
          ordered(html, "gabby-roof-dance.webp", 'data-hit="gabby"', "roof-ride-" + version + ".webp",
            "roof-ride-" + version + "-still.webp", "driveby-roof-" + version + "-blue.webp", "snowStages");
          assert.equal(html.includes('data-mirror="true"'), version === 2);
          const knocked = render(pass, 0, true);
          ordered(knocked, 'data-gag="true"', "gabbyAnger", "HMPH!");
          assert.ok(!knocked.includes('data-hit="gabby"'));
        }
        if (variant === "reindeer") {
          ordered(html, "flightShadow", "gallop", "reindeer-sleigh.webp", 'data-hit="santa"');
          assert.deepEqual(HO_LINES, ["Ho ho ho!", "Ho ho... HO!", "Ho ho ho! Watch it!"]);
          assert.equal((html.match(/data-hit="santa"/g) ?? []).length, 2);
        }
        const apparatus = follower ?? (variant === "engine" || variant === "ladder" ? variant : null);
        if (apparatus) {
          const truck = apparatus === "engine" ? "engine-3911" : "ladder-3919";
          ordered(html, 'data-fire-truck="' + apparatus + '"', truck + ".webp", truck + "-twinkle-0.webp",
            truck + "-twinkle-1.webp", truck + "-left.webp", truck + "-right.webp", "snowStages",
            follower ? 'data-hit="follower"' : 'data-hit="truck"');
          assert.equal(html.includes("-bar.webp"), apparatus === "engine");
        }
        for (let i = 1; i <= 5; i++) {
          const covered = render(pass, i);
          const active = Array.from(covered.matchAll(/<img data-on="true"[^>]* src="([^"]+)"/g), ([, path]) => path);
          const stages = pickStuckVehicle(variant)?.stages ?? REINDEER.stages;
          assert.deepEqual(active, [stages[i - 1], ...(follower ? [pickStuckVehicle(follower)?.stages[i - 1]] : [])]);
          if (variant === "chaos") assert.match(covered, /drivebyPileShade/);
          if (variant === "classic" || variant === "roof") assert.match(covered, /class="burial"/);
        }
      }
    }
  });
}

test("absolute registration of cab, sleigh, rider and tow layers across all stage sizes", () => {
  const close = (a: number, b: number, tolerance = .001) => assert.ok(Math.abs(a - b) < tolerance, a + " vs " + b);
  function aspect(box: Box, width: number, height: number) {
    close((box[2] - box[0]) / (box[3] - box[1]), width / height, .003);
  }
  aspect(CLASSIC.art, 1152, 768);
  aspect(CLASSIC.sleigh, 741, 693);
  aspect(ROOF.sleigh, 741, 693);
  aspect(ROOF.art, 720, 567);
  aspect(CHAOS.ambulance, 797, 469);
  aspect(CHAOS.sleigh, 568, 567);
  aspect(CHAOS.legs, 118, 148);
  aspect(MYLIE_CHAOS.box, 480, 620);
  aspect(MYLIE_SLEIGH.box, 250, 371);
  aspect(CARTOON_CAB.box, 475, 299);
  aspect(CHAOS_CAB.box, 468, 330);
  aspect(REINDEER.art, 680, 268);
  assert.deepEqual(CARTOON_CAB.box, [528, 186.67, 816, 368]);
  assert.deepEqual(CHAOS_CAB.box, [237, 192, 393, 302]);
  assert.deepEqual(place(CLASSIC.art, CLASSIC.art), { left: "0%", top: "0%", width: "100%", height: "100%" });
  for (const spec of Object.values(VARIANTS)) {
    const [x0, y0, x1, y1] = spec.stage;
    const vars = stageVars(spec) as Record<string, string>;
    close(+vars["--w"], (x1 - x0) * spec.unit);
    close(+vars["--below"], (y1 - spec.floor) * spec.unit);
    assert.equal(vars["--ar"], (x1 - x0) + " / " + (y1 - y0));
  }
  for (const [version, x, y] of [[1, 694.4, 278], [2, 256, 264]] as const) {
    const [left, top, right, bottom] = GABBY_ROOF[version].box;
    close((left + right) / 2, x);
    close(top + (bottom - top) * 250 / 270, y);
    assert.ok((VARIANTS.roof.floor - top) * VARIANTS.roof.unit < 1.18, "fists above the lane");
  }
  assert.equal(GABBY.frames, 36);
  assert.match(css, /\.gabbySheet\s*\{[^}]*width: 3600%;[^}]*max-width: none;/);
  assert.match(css, /\.groundShadow\s*\{[^}]*position: absolute;/);
  assert.match(css, /\.convoy\s*\{[^}]*aspect-ratio: var\(--ar\)/);
  assert.match(css, /\.roofStill \{ visibility: hidden; \}/);
  assert.match(css, /\.winterLane\[data-paused="true"\] \.roofMoving \{ visibility: hidden; \}/);
});

test("ordinary truck retains its session gate and no winter scene is imported on the regular path", () => {
  const ordinary = read("components/AmboScroll.tsx");
  assert.match(ordinary, /millstadt:ambulance-drive-by-shown/);
  assert.match(ordinary, /sessionStorage\.getItem\(SESSION_KEY\)/);
  assert.match(ordinary, /onAnimationStart=[\s\S]*sessionStorage\.setItem\(SESSION_KEY, "true"\)/);
  assert.doesNotMatch(ordinary, /cartoon-ambo/);
  assert.equal(ordinary.match(/src=\{MEDIC\}/g)?.length, 2, "both the static and moving truck use the fleet cutout");
  assert.deepEqual(readFileSync("public/images/millstadt-ems/medic-3935.webp"), readFileSync("public/images/winter/fleet/3935.webp"));
  assert.match(ordinary, /dynamic\(\(\) => import\("\.\/drive-by\/WinterDriveBy"\)\)/);
  assert.doesNotMatch(ordinary + read("components/AmboScroll.module.css"), /\/images\/winter\/|^import .*?from .*?drive-by\/(?:art|Winter|ParkedStill)/m);
});
