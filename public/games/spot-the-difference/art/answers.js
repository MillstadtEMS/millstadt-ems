// Picture answers use Kids Club's GearArt palette and the word game's bandage.
// Captions on the buttons supply the accessible names.
const navy = "#122957";

function tiles(digits) {
  // Draw digits as paths so the tiles don't depend on fonts or phone detection.
  const strokes = {
    1: "M-6 -7L1 -13V13M-6 13H7",
    2: "M-7 -6C-7 -17 8 -16 7 -6C7 0 -7 5 -7 13H7",
    3: "M-7 -12H6L-2 -2C10 -4 11 16 -3 13L-7 11",
    5: "M6 -13H-6L-7 -1C9 -10 12 14 -1 13Q-5 13 -7 11",
    9: "M7 -5A7 8 0 1 1 -7 -5A7 8 0 1 1 7 -5Q7 6 -3 13",
  };
  return [...digits]
    .map(
      (digit, i) => `
    <g transform="translate(${18 + 32 * i} 48)">
      <rect x="-14" y="-21" width="28" height="47" rx="6" fill="#4275ae" stroke-width="3"/>
      <rect x="-14" y="-21" width="28" height="42" rx="6" fill="${["#ffcf43", "#7ee6c0", "#89ddff"][i]}" stroke-width="3"/>
      <path d="${strokes[digit]}" stroke-width="5"/>
    </g>`,
    )
    .join("");
}

// Keep the medicine alone on the floor. No one handles it in either picture.
const floor = `
  <path d="M7 60H93L97 83Q50 94 3 83Z" fill="#f4daaf" stroke="none"/>
  <path d="M5 60H95M13 82H87M30 60L23 81M69 60L76 81" stroke="#b57851" stroke-width="3"/>`;
const pill = `
  <g transform="translate(50 61) rotate(-20)">
    <rect x="-28" y="-13" width="56" height="26" rx="13" fill="white"/>
    <path d="M0 -13H-15A13 13 0 0 0 -15 13H0Z" fill="#6ba8eb"/>
  </g>`;

const drawings = {
  aed: `
    <path d="M33 24V15Q33 9 39 9H61Q67 9 67 15V24" stroke-width="8"/>
    <rect x="7" y="20" width="86" height="71" rx="12" fill="#a4193c"/>
    <rect x="7" y="20" width="86" height="64" rx="12" fill="#dd3038"/>
    <path d="M23 20v4M77 20v4M23 84v6M77 84v6" stroke-width="8"/>
    <path d="M24 49L31 32L38 49M27 44H35M54 32H44V49H54M44 40H52M61 32V49H66C79 49 79 32 66 32Z" stroke="white" stroke-width="4.5"/>
    <path d="M50 79C10 54 46 51 50 60C54 51 90 54 50 79Z" fill="white" stroke="none"/>
    <path d="M52 56L46 67H51L48 76L57 64H51L55 56" stroke="none" fill="#dd3038"/>`,

  helmet: `
    <path d="M23 55L47 78L55 44M47 78Q66 98 75 52" stroke-width="6"/>
    <path d="M9 45Q4 54 10 62L24 65L46 54L89 52L93 42Z" fill="#50658b"/>
    <path d="M6 50C7 3 73 -3 89 36L95 46L43 48L23 57Q4 58 6 50Z" fill="#bcea3d"/>
    <path d="M16 43Q20 26 37 22" stroke="white" stroke-width="5"/>
    <path d="M25 45L37 39M48 32L62 37M55 21L70 26" stroke-width="6"/>
    <rect x="49" y="76" width="14" height="10" rx="3" fill="#ff6151" stroke-width="3"/>`,

  shoe: `
    <g transform="rotate(-11 50 50)">
      <path d="M8 64L15 26Q18 22 24 28Q31 39 42 32L49 24L73 49Q94 54 92 69L7 68Z" fill="#28c7b5"/>
      <path d="M15 42Q32 43 32 63H10ZM66 65Q66 57 76 50Q92 54 92 65Z" fill="#ffe261"/>
      <path d="M8 62H92Q96 78 78 78H9Q3 70 8 62Z" fill="white"/>
      <path d="M43 43L55 36M51 51L64 44" stroke-width="8"/>
      <path d="M43 43L55 36M51 51L64 44" stroke="white" stroke-width="3"/>
      <path d="M15 76V72M25 76V72M59 76V72M69 76V72" stroke-width="3"/>
    </g>`,

  glove: `
    <g transform="rotate(-12 50 50)">
      <path d="M29 81L12 54Q8 40 18 43Q23 44 29 53V22A7 7 0 0 1 43 22V13A7 7 0 0 1 57 13V19A7 7 0 0 1 71 19V30A7 7 0 0 1 85 30V52Q85 65 75 81Z" fill="#a67aff"/>
      <path d="M43 22V35M57 19V34M71 30V39M29 53Q36 55 38 65" stroke-width="3"/>
      <path d="M56 46V66M47 51L65 61M47 61L65 51" stroke="white" stroke-width="4"/>
      <rect x="24" y="75" width="55" height="17" rx="6" fill="#ffc847"/>
      <path d="M36 78V84M46 78V84M56 78V84M66 78V84" stroke-width="3"/>
    </g>`,

  pick: `${floor}${pill}
    <path d="M43 36H57V24H69L50 7L31 24H43Z" fill="#ffb53a"/>`,

  tell: `
    <g stroke-width="3.4">
      <path d="M47 92Q46 60 69 60Q92 60 95 92Z" fill="#286be1"/>
      <circle cx="81" cy="17" r="10" fill="#523247"/>
      <path d="M46 45Q38 13 68 14Q94 13 92 44Q88 58 80 60L53 56Z" fill="#523247"/>
      <path d="M49 37Q60 37 69 27Q72 34 81 36Q89 34 87 44L82 48Q78 64 67 64Q47 64 49 37Z" fill="#d78b54"/>
      <path d="M56 42v2M71 42v2" stroke-width="4.2"/>
      <path d="M59 52q4 4 9 0" stroke-width="3"/>
      <path d="M4 92Q5 74 23 74T47 92Z" fill="#ffbd3d"/>
      <g transform="rotate(-15 24 58)">
        <path d="M40 55Q47 72 27 78Q10 78 9 56Q10 43 24 43Q39 43 40 55Z" fill="#ffcd99"/>
        <path d="M12 68Q-2 64 8 52Q6 42 15 44Q18 34 25 41Q42 37 41 53Q33 56 27 51Q20 60 14 57Z" fill="#753b30"/>
        <path d="M24 60v2M36 59v2" stroke-width="4"/>
        <ellipse cx="31" cy="69" rx="3" ry="3.5" fill="${navy}" stroke="none"/>
      </g>
      <path d="M14 8H34Q43 8 43 17V21Q43 28 35 28H30L22 36V28H14Q5 28 5 20V17Q5 8 14 8Z" fill="#89ddff"/>
      <path d="M16 18h.1M24 18h.1M32 18h.1" stroke-width="4"/>
    </g>`,

  hide: `${floor}${pill}
    <path d="M49 34L43 22Q40 13 50 17L59 21Q73 18 83 24L89 21Q98 17 94 29L91 37Q94 54 89 66L93 73Q97 84 86 78L80 75Q68 79 55 74L45 79Q35 83 40 72L44 66Q41 46 49 34Z" fill="#ab89ff"/>
    <path d="M56 37Q65 29 77 33" stroke="white" stroke-width="4"/>
    <path d="M53 63Q65 71 80 63" stroke="#7056ba" stroke-width="5"/>`,

  ice: `
    <ellipse cx="50" cy="84" rx="45" ry="8" fill="#a4ebff" stroke="none"/>
    <path d="M11 34Q9 29 17 26L52 13Q56 12 60 15L87 27Q91 29 90 35L86 71Q85 75 79 77L45 88Q42 89 36 86L12 72Z" fill="#c9faff"/>
    <path d="M11 31L41 44L90 31L86 71Q85 75 79 77L45 88Q42 89 36 86L12 72Z" fill="#66d5ff"/>
    <path d="M41 44L44 88L36 86L12 72L11 31Z" fill="#4ca4ef"/>
    <path d="M50 55L74 48M51 65L60 62M24 47L25 60M38 29L54 23" stroke="white" stroke-width="5"/>`,

  bandage: `
    <g transform="rotate(-33 50 50)">
      <rect x="3" y="32" width="94" height="36" rx="17" fill="#ffc689"/>
      <rect x="33" y="28" width="34" height="44" rx="8" fill="#f8889d"/>
      <path d="M15 46h8m-8 9h8m55-9h8m-8 9h8" stroke="#a25744" stroke-width="3"/>
      <path d="M50 43v14m-7-7h14" stroke="white"/>
    </g>`,

  water: `
    <path d="M62 51H79V73L93 68Q91 79 83 82L90 91H51L58 82Q48 76 48 69L62 73Z" fill="#42cafa"/>
    <path d="M68 57V77M64 82L61 87" stroke="white" stroke-width="4"/>
    <path d="M32 14H45V34H32Z" fill="#7798c7"/>
    <rect x="18" y="8" width="41" height="12" rx="6" fill="#497bea"/>
    <path d="M10 29H28Q38 21 48 29H66Q82 29 82 49H59Q58 44 49 47Q39 54 28 46H10Z" fill="#c5d5ed"/>
    <rect x="56" y="45" width="29" height="10" rx="4" fill="#95b0d1"/>
    <rect x="5" y="23" width="12" height="30" rx="4" fill="#95b0d1"/>
    <path d="M29 36H49" stroke="white"/>
    <path d="M48 85L36 81M54 66L50 61M89 63L92 60" stroke="#1483d9" stroke-width="5"/>`,
};

export function answerArt(id) {
  if (id === "gloves" || id === "cot")
    return `<img src="art/${id}.svg" alt="">`;
  const key = String(id);
  const picture = ["123", "555", "911"].includes(key)
    ? tiles(key)
    : Object.hasOwn(drawings, key) && drawings[key];
  if (!picture) return "";
  return `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 100 100" fill="none" stroke="${navy}" stroke-width="4.4" stroke-linejoin="round" stroke-linecap="round">${picture}</svg>`;
}
