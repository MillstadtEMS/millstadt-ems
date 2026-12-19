// Shared identity definitions. The existing rig works in metres.
export const RESPONDERS = Object.freeze({
  ethan: Object.freeze({
    identity: "ethan",
    name: "Ethan",
    sex: "male",
    heightLabel: "6′0″",
    height: 1.8288,
    skin: 0xe9b38f,
    hair: 0x59402b,
    hairLight: 0x8c6944,
    hairDark: 0x38271d,
    eyes: 0x517e77,
    shoulders: 0.429,
    waist: 0.173,
    hips: 0.167,
  }),
  emma: Object.freeze({
    identity: "emma",
    name: "Emma",
    sex: "female",
    heightLabel: "5′6″",
    height: 1.6764,
    skin: 0xf3c6a6,
    hair: 0xb58a4d,
    hairLight: 0xe2c180,
    hairDark: 0x836039,
    eyes: 0x6a7950,
    shoulders: 0.353,
    waist: 0.152,
    hips: 0.190,
  }),
});

// Earlier versions stored a sex, height, and skin index. Migrate those saves
// using sex and discard the old customizable height/skin choices.
export function normalizeResponder(input) {
  if (!input || typeof input !== "object") return null;
  const id = Object.hasOwn(RESPONDERS, input.identity)
    ? input.identity
    : input.sex === "male" ? "ethan" : input.sex === "female" ? "emma" : null;
  return id ? { identity: id, sex: RESPONDERS[id].sex } : null;
}

export function responderSpec(input) {
  const normalized = normalizeResponder(input);
  return normalized ? RESPONDERS[normalized.identity] : null;
}

function blend(a, b, weight) {
  let result = 0;
  for (const shift of [16, 8, 0]) {
    const channel = Math.round(((a >> shift) & 255) * (1 - weight) +
      ((b >> shift) & 255) * weight);
    result |= channel << shift;
  }
  return result;
}

// Uses the game's existing merged-geometry builder and head coordinate
// system. No extra renderer, texture downloads, or animation rig needed.
// Vector3 is supplied from the same Three.js instance as the game.
export function drawResponderHead({ shape, oval, band }, profile, Vector3) {
  const spec = RESPONDERS[profile.identity];
  if (!spec) throw new Error("Unknown responder identity");
  const emma = spec.identity === "emma";
  const skin = spec.skin;
  const hair = spec.hair;
  const darkHair = spec.hairDark;
  const lightHair = spec.hairLight;
  const shadow = blend(skin, 0x805039, 0.36);
  const cheek = blend(skin, 0xc96b65, emma ? 0.28 : 0.12);
  const lip = blend(skin, 0xb35c58, emma ? 0.48 : 0.34);
  const upperLip = blend(lip, 0x743d37, 0.16);
  const sclera = 0xf4efe4;
  const eyeDark = 0x262629;
  function line(color, radius, points) {
    for (let i = 1; i < points.length; i++) {
      band(color, new Vector3(...points[i - 1]), new Vector3(...points[i]), radius, radius);
    }
  }

  // Head shape: Emma has a softer tapered jaw and rounded cheeks;
  // Ethan has a broader jaw, straighter forehead and stronger chin.
  shape(skin, [
    [.067, .026, .039, .045], [.078, emma ? .040 : .049, .054, .046],
    [.091, emma ? .055 : .071, .073, .034], [.113, emma ? .071 : .083, .087, .024],
    [.140, emma ? .085 : .087, .096, .018], [.153, emma ? .091 : .090, .099, .014],
    [.176, .089, .101, .012], [.199, emma ? .087 : .090, .101, .010],
    [.224, .085, .097, .008], [.248, .077, .090, .005],
    [.274, .061, .075, .002], [.290, .042, .049], [.299, .019, .023],
  ], 32, .89);

  // Short, closely trimmed beard follows Ethan's jaw and stays below
  // the nose and mouth. Sideburns meet the hair in profile.
  if (!emma) {
    const beard = blend(darkHair, skin, .23);
    const beardHighlight = blend(hair, skin, .31);
    oval(beard, 0, .088, .058, .054, .026, .040);
    for (const side of [-1, 1]) {
      oval(beard, side * .045, .101, .050, .040, .036, .043, side * .23);
      oval(beard, side * .071, .127, .041, .016, .041, .048, -side * .16);
      oval(darkHair, side * .086, .165, .022, .009, .042, .026, side * .08);
      for (let i = 0; i < 5; i++) {
        const x = side * (.014 + i * .011);
        oval(i % 2 ? beardHighlight : beard, x, .099 + i * .003, .091 - i * .003,
          .008, .010, .008, side * .25);
      }
      oval(darkHair, side * .012, .133, .113, .016, .007, .007, -side * .16);
    }
  }

  for (const side of [-1, 1]) {
    oval(skin, side * .088, .155, .002, .014, .027, .018);
    oval(shadow, side * .097, .157, .008, .006, .015, .011);
    oval(cheek, side * .054, .145, .088, .024, .014, .014, side * .16);

    const eyeX = side * .035;
    const eyeWidth = emma ? .019 : .017;
    const eyeHeight = emma ? .008 : .0068;
    oval(shadow, eyeX, .177, .104, eyeWidth + .003, eyeHeight + .003, .009, side * .19);
    oval(sclera, eyeX, .177, .112, eyeWidth, eyeHeight, .005, side * .17);
    oval(spec.eyes, eyeX, .177, .117, .0072, .0070, .0029);
    oval(eyeDark, eyeX, .177, .1195, .0037, .0045, .0017);
    oval(0xfff9ef, eyeX + .0018, .1797, .121, .0016, .0016, .0009);
    line(emma ? 0x594031 : darkHair, emma ? .0021 : .0015, [
      [side * .017, .177, .116], [side * .028, .184, .119],
      [side * .038, .185, .116], [side * .050, .182, .110],
      [side * .055, .177, .105],
    ]);
    // Brow arches are intentionally different for recognition at game scale.
    line(emma ? 0x775638 : darkHair, emma ? .0037 : .0054, [
      [side * .018, .195, .110],
      [side * .030, emma ? .200 : .196, .112],
      [side * .043, emma ? .200 : .196, .107],
      [side * .056, .193, .101],
    ]);
    oval(shadow, side * .008, .142, .124, .005, .0023, .0034);
  }

  oval(skin, 0, .164, .114, emma ? .008 : .010, emma ? .019 : .024, .011, 0, 0, -.24);
  oval(skin, 0, .146, .124, emma ? .011 : .013, .009, .011);
  oval(blend(skin, 0x8e4c45, .13), 0, .123, .112, .022, .015, .010);
  oval(lip, 0, .118, .123, emma ? .021 : .022, .005, .004);
  line(upperLip, .0025, [
    [-.024, .123, .116], [-.014, .120, .124], [0, .119, .126],
    [.014, .120, .124], [.024, .123, .116],
  ]);
  oval(blend(skin, lip, .55), 0, .114, .123, .014, .0026, .0026);
  if (!emma) oval(blend(darkHair, hair, .52), 0, .098, .111, .012, .008, .004);

  // Common scalp, with the hairstyle silhouette and stylized strand groups
  // customized by person. All parts are included in the rig's head mesh.
  shape(hair, [
    [.157, .052, .043, -.050], [.176, .076, .073, -.031],
    [.209, .091, .093, -.012], [.235, .093, .104, -.002],
    [.258, .084, .100, .002], [.281, .067, .084, .003],
    [.299, .047, .056, .003], [.310, .023, .029],
  ], 28, .9);

  if (emma) {
    // Blonde side-parted hair, swept away from the face and pulled into a
    // visible ponytail. Broad highlighted locks read in front and rear views.
    oval(hair, 0, .183, -.071, .087, .105, .061);
    for (const side of [-1, 1]) {
      oval(hair, side * .084, .205, .007, .016, .059, .066, -side * .12);
      oval(darkHair, side * .084, .163, -.027, .015, .049, .054, -side * .17);
      oval(lightHair, side * .081, .221, .038, .014, .048, .029, side * .38);
    }
    for (let i = 0; i < 6; i++) {
      const f = i / 5;
      oval(i % 2 ? hair : lightHair, -.055 + .011 * i, .253 + .010 * f,
        .060 + .009 * f, .057 - .003 * i, .017, .029, -.41);
      oval(i % 2 ? lightHair : hair, .058 - i * .006, .246 + .010 * f,
        .056 + .008 * f, .034, .015, .027, .63);
    }
    oval(darkHair, 0, .165, -.117, .047, .023, .027, .14);
    oval(0x28313a, 0, .162, -.145, .039, .018, .021);
    // Tapered ponytail down the back of the head and neck.
    for (let i = 0; i < 6; i++) {
      const x = (i - 2.5) * .013;
      oval(i % 2 ? lightHair : hair, x, .122, -.170 - .003 * (i % 2),
        .022, .065 - .003 * Math.abs(i - 2.5), .039, -.13, -.08, .13);
    }
    for (const side of [-1, 1]) {
      oval(hair, side * .079, .138, -.040, .012, .059, .035, -side * .22);
      oval(lightHair, side * .082, .148, -.027, .008, .050, .015, -side * .20);
    }
  } else {
    // Ethan's short brown hair has a distinct swept-up top, dark cropped
    // sides, and narrow sideburns blending into the trimmed beard.
    for (const side of [-1, 1]) {
      oval(darkHair, side * .082, .208, .009, .013, .040, .070);
      oval(hair, side * .082, .229, .006, .015, .027, .061, -side * .25);
    }
    for (let i = 0; i < 8; i++) {
      const x = -.071 + i * .020;
      const peak = .271 + .034 * Math.sin((i + 1) / 9 * Math.PI);
      oval(i % 3 ? hair : lightHair, x, peak, .052 - .004 * i,
        .029, .025 + .004 * (i % 2), .061, -.37, .18, -.15);
      oval(i % 2 ? lightHair : hair, x + .003, peak + .012,
        .077 - .004 * i, .015, .012, .040, -.39, .21, -.18);
    }
    for (let i = 0; i < 5; i++) {
      oval(i % 2 ? darkHair : hair, -.063 + i * .031, .241, -.065,
        .027, .030, .040, -.28);
    }
  }
}

// A single selector row avoids navigating into nonexistent controls.
// The host provides the two existing cartoon portrait image URLs.
export function responderChoices(portraits, checkMarkup = "") {
  return '<div class="dp-field" role="group" aria-label="Responder">' +
    '<div class="dp-row dp-responders">' +
    Object.values(RESPONDERS).map(p =>
      '<button type="button" data-choice="identity" data-value="' + p.identity +
      '" aria-label="' + p.name + ', ' + p.heightLabel +
      '"><img src="' + portraits[p.identity] + '" alt="" draggable="false">' +
      '<span><b>' + p.name + '</b><small>' + p.heightLabel + '</small></span>' +
      checkMarkup + '</button>'
    ).join("") + '</div></div>';
}

export const responderChoiceCSS = `
.dp-root .dp-responders{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(8px,1.2vw,16px)}
.dp-root .dp-responders button{display:flex;align-items:center;justify-content:flex-start;text-align:left;gap:clamp(6px,1vw,12px);width:100%;height:auto;min-height:clamp(60px,11vh,94px);min-width:0;padding:8px 10px}
.dp-root .dp-responders button img{height:clamp(46px,9vh,76px);width:clamp(46px,9vh,76px);max-width:42%;object-fit:cover;object-position:left center;border-radius:8px;flex:none;pointer-events:none}
.dp-root .dp-responders button[data-value=emma] img{object-position:right center}
.dp-root .dp-responders button span{display:grid;gap:2px;flex:1;min-width:0}
.dp-root .dp-responders button span b{font-size:clamp(15px,2vw,22px);line-height:1.1;white-space:nowrap}
.dp-root .dp-responders button span small{font-size:12px;font-weight:600;white-space:nowrap;line-height:1.1}
.dp-root .dp-responders button>svg{flex:none;width:16px;height:16px;margin-left:auto}
@media(max-width:540px){.dp-root .dp-responders button{padding:6px;gap:5px}.dp-root .dp-responders button img{height:42px;width:42px;max-width:35%}.dp-root .dp-responders button>svg{display:none}}
`;
