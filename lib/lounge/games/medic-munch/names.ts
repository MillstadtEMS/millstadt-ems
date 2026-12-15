import "server-only";

// Add exact, correctly spelled real names here. No partial matches, initials
// or number substitutions grant an exception. This never bypasses ownership,
// employee impersonation, format, links or uniqueness checks.
const ALWAYS_ALLOW = `
  Hancock Cassidy Dickerson Dickinson Dickens Dickson Dickie Richard Rick
  Cassandra Cassie Cass Caspian Cassian Cassius Massimo Bass Bassett Basset
  Glass Grass Glassman Sass Russell Scunthorpe Essex Sussex
  Peniston Penistone Cockburn Peacock Hitchcock Wilcox Cox Cocks Cockrell
  Bush Fuchs Gayle Gaylord Gaye Gaynor Sexton Butterworth
  Butts Buttler Butler Hooten Dykes Horner Horn Hooker Cumming Cummings
  McManus Janus Angus Anaïs Anita Analisa Annalisa Analía Annalise Jesus
  Narciso Concepción Ponce Jaime Lupita Rosario Chuy Enrique Pepe Pedro
  Pippa Piper Tina Kitty Mary Jane Crystal Jack Daniel Jameson
  Amber Bud Brandy Sherry Maryann Benjamin Ben Will Brooke
  Dominic Thomas Tommy Edward Eddie Jennifer Megan Janet Fatima
  Michelle Mitchell Monica Matt Kendall Kenneth Kennedy Kim Mira
  Elizabeth Allison Alyssa Lisa Elsa Melissa Poppy Gilbert Peter
  Ash Ashley Ashleigh Asha Ari Ashlyn Josh Miles Carter Ryan Henry
  Hunter Chase Dylan Grant Damon Sean Travis Parker Allison Alexa
  Ella Sasha Stacy Rebecca Bobby Susan Roger Stephen Steven Douglas
  KJ O'Connor Roberta Molly
  Amanda Keith Ann Anne Joy Bobby Bob Betsy Bobbie David Kaitlin
`.trim().toLowerCase().split(/\s+/);

// Add whitespace-separated English/Spanish words here. For multiword or
// sound-alike pranks write the words together. Add very short abbreviations
// to WHOLE instead, so a couple of initials don't reject unrelated surnames.
const BLOCKED = `
  hughgrection ivanatinkle williestroker sicko suck pecker backshot fook fvck
  tinkle prankname milf onlyfan urelame jackmeoff heynow
  asshole asshat assman badass sillyass azzhole asses assface bltch btch seggs sht
  peehead stoned fent gringo gordo gorda nategiggers neildown anitabath ipfreely
  eileendover patmyaz harrypitts benitocamelo rosamelano joemama yomomma suflay sueflay
  nword urmom yourmom thicc fubar shizzle pwned screwu screwyou milfstuff braindead
  cumshot rape molester molestar bimbo coward vaping onlyfans gayboy shiz lameass
  sheetface tbag nutsack deez nudz dirtyhoe nutz pussycat lezzie vaporizer sonofa
  pendeja pene mamadas lamelo lamelas melamas cojudo chingar pinche marica
  juanabeso elvergalarga aquilescastro armandoverga
  fuck fuk fck phuck phuk phuc fuq fuc fxck effing mfkr motherf mfing friggin frick freaking
  shit shyt sh1t shite crap bullshit bitch bich biatch bastard asshole asswipe arsehole
  douche douchebag dumbass jackass piss dick cock ballsack cunt twat slut whore hoe
  dildo dyke fag homo tranny nigger nigga nigr nigg chink spic kike wetback beaner gook
  retard nazi hitler heilhitler whitepower supremacist skinhead kkk swastika racist
  godie xtc kys kill murder shootyou stabyou death diebitch threat bomb gunman suicide hangyou
  idiot moron loser stupid trash ugly fatty dumb jerk creep freak clown idiot nerd dork
  sucks suckit suckmy deeznuts deeznutz nutsack dipshit jackoff jerkoff blowme
  porn sex xxx horny sexy boobs boobies tits titty penis vagina anal anus pussy
  booty butthead butt crackhead balls boner bonerz schlong orgy nude naked hentai
  spank sperm semen viagra condom orgasm testicle nipple gangbang stripclub erotic
  poop poo peepee fart turd toilet potty dookie skidmark diarrhea barf vomit
  alcohol booze drunk beer tequila vodka rumand whiskey whisky bourbon ginand wine
  lager brewski corona budlight coors margarita bacardi jager patron modelo
  drug weed kush marijuana cannabis cocaine coke crack meth fentanyl stoner heroin
  xanax opioid oxycodone dope blunt bong ganja pothead hashish shroom ecstasy
  bruh broseph dude homie yeet swag slay litty skibidi rizz sigma gyatt gyat
  drip cringe simp susboy sussy baddie finna famboi lowkey highkey capper
  nocap troll vibe savage lmao rofl yolo baller hella noob bae thot dank woot
  wtf stfu gtfo lmfao smh dgaf idgaf afk omg finna bussin onfleek deadass
  cabron pendej puta puto mierda caca culo culero chinga chingo chingon joder
  concha cono mamon zorra pinche carajo cojones polla maricon gilipollas estupido
  estupida imbecil idiota baboso tonto tonta bobo estupide pajero putamadre
  verga huevos huevon pija pendejo maldito mierda malparido mierda marica
  pichula guevon mamaguevo mamahuevo cachete joto pendeja perra chingada
  matate muerte temato matarte asesino apestar pedo pipi mierda orina mear
  borracho cerveza trago vino licor droga mota marihuana cocaina pastilla
  chulo chala weon huey guey andale chido vato wey guay chevere neta pinchi
  mikehunt mykhunt mikehock mikehawk hughjanus hughjass hughjackoff benhover
  bendover benndover patmcgroin philmycrack philmcavity philupma anitahandjob
  anitacock amandahug amandahump ivanahump ivanahand imaweiner alfuck
  alohasnackbar seymourbutts seymourbutz busterhymen dixienormous haywoodjab
  haywoodjablome harryaz harrybal ligma sugma updog moelester moehlester
  eataweiner eatas mikeoxlong mikeoxbig sofaking jackmehoff
  benitolascam
`.trim().toLowerCase().split(/\s+/);

const WHOLE = `
  yo yass frfr wap heil lame luser bigd ghetto wyll noscope toxic leet nah ayy smelly vape goofy
  ass tit cum sex gay hell damn goddamn crap poop poo pee pot rum gin ale thc lsd
  mdma thc molly xxx 420 69 666 88 1488 1312 80085 8008 8008135 ss wp hh
  wtf wth fml fu fk stf gtfo kys kms ffs mf af pos sob bs bff lol jk xd
  lmao fr idk ikr btw omg brb smh bros bro brah bruh fam sis bet cap sus
  fire goat lit rad chill cool epic boss king queen gang gangsta buss lit omg
  afk lmk thx rofl tbh imo yolo ez gg ggwp rip asap bae boyo boi ohsnap
  alv nmms nms hdpt hdp ptm ctm hp qlo mrd nomanches pto buey orale we wena
  put4 gato loco tito pato kulo perico pedos cagar sexo cojo pito
`.trim().toLowerCase().split(/\s+/);

const RESERVED = /admin|milstadt|oficial|superuser|moderator|chief|dispatch|management|webmaster|suport|securityteam|owner|ambulanceservice|^ems$|^mas$|^system$|^police$/;
const CODE = /69|420|666|88|1488|1312|80085?|8008135|5318008/;
const LOOKALIKES: Record<string, string> = {
  "а":"a","α":"a","ɑ":"a","в":"b","β":"b","ь":"b","ϲ":"c","с":"c","ԁ":"d",
  "е":"e","ε":"e","є":"e","ғ":"f","ϝ":"f","ɡ":"g","һ":"h","н":"h","η":"h",
  "і":"i","ι":"i","ı":"i","ї":"i","ј":"j","κ":"k","к":"k","ӏ":"l","ł":"l",
  "м":"m","μ":"m","ո":"n","п":"n","ν":"v","о":"o","ο":"o","ø":"o","р":"p",
  "ρ":"p","ԛ":"q","г":"r","ѕ":"s","т":"t","τ":"t","υ":"u","ս":"u","ѵ":"v",
  "ԝ":"w","ω":"w","х":"x","χ":"x","у":"y","ү":"y","ζ":"z","ᴢ":"z","ß":"ss",
  "æ":"ae","œ":"oe","ð":"d","þ":"th","ŋ":"n","đ":"d","ſ":"s",
};

const fold = (s: string) => s.toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "")
  .replace(/\p{L}/gu, c => LOOKALIKES[c] ?? c);
const squash = (s: string) => s.replace(/(.)\1+/gu, "$1");
const reverse = (s: string) => [...s].reverse().join("");
export const nameKey = (s: string) => fold(s).replace(/[^\p{L}0-9]/gu, "");

// A compound surname must match in full, including the word boundary.
const allowed = new Set([...ALWAYS_ALLOW, "garcia lopez"].map(fold));
const fragments = new Set(BLOCKED.map(squash).filter(value => value.length >= 3));
const literal = BLOCKED.filter(value => squash(value).length < 3);
const whole = new Set(WHOLE);
const hidden = new Set(WHOLE.filter(word => word.length > 3).map(squash));
const disguises = (key: string) => new Set([
  key, key.replace(/vv/g, "w"), key.replace(/[0-9]/g, ""),
  ...["oizeasgtbg", "olzeasgtbg", "oiseasgtbq", "oizaashteg"].map(map =>
    key.replace(/[0-9]/g, n => map[+n])),
]);

function blocked(key: string): boolean {
  if (CODE.test(key.replace(/\D/g, ""))) return true;
  for (const variant of disguises(key)) {
    const flat = squash(variant);
    const back = reverse(flat);
    const originalBack = reverse(variant);
    if ([variant, originalBack, flat, back].some(word => whole.has(word))) return true;
    if (hidden.has(flat) || hidden.has(back)) return true;
    if (literal.some(word => variant.includes(word) || originalBack.includes(word))) return true;
    for (const word of fragments) {
      if (flat.includes(word) || back.includes(word)) return true;
    }
  }
  return false;
}

export type EmployeeName = { id: string; firstName: string; lastName: string };
export type Entry = EmployeeName & { chosen: string | null };

export function checkName(value: unknown, me: EmployeeName, staff: EmployeeName[]): string | null {
  if (typeof value !== "string") return null;
  const name = value.normalize("NFC").replace(/’/gu, "'").trim();
  if ([...name].length > 14 || !/^[\p{L}0-9 '.-]+$/u.test(name)
    || (name.match(/\p{L}/gu)?.length ?? 0) < 2
    || (name.match(/[0-9]/g)?.length ?? 0) >= 7) return null;
  const key = nameKey(name);
  // Reject arbitrary domains (but allow initials like A.J.) and mixed-script
  // homographs. NFKD + lookalikes also catches single-alphabet disguises.
  if (/\.[\p{L}]{2,}(?:\b|$)|^www|^http/iu.test(name)
    || (/\p{Script=Latin}/u.test(name) && /[\p{Script=Cyrillic}\p{Script=Greek}]/u.test(name))) return null;
  const identities = staff.filter(s => s.id !== me.id)
    .map(s => squash(nameKey(s.firstName + s.lastName)));
  for (const variant of disguises(key)) {
    const compact = squash(variant);
    if (RESERVED.test(compact) || (compact.length > 3 && RESERVED.test(reverse(compact))) || identities.includes(compact)) return null;
  }
  const first = me.firstName.normalize("NFC").replace(/’/gu, "'").toLowerCase();
  const initial = [...me.lastName.toLowerCase()][0];
  if (name.toLowerCase() === first || name.toLowerCase() === first + " " + initial
    || allowed.has(name.toLowerCase().normalize("NFD").replace(/\p{M}/gu, ""))) return name;
  const tokens = fold(name).split(/[^\p{L}0-9]+/u);
  if (blocked(key) || tokens.some(token => !allowed.has(token) && blocked(token))) return null;
  return name;
}

// Resolve the entire name directory on each read. A new policy, or a new
// employee whose name collides, takes effect even for past weekly scores.
// Good reservations win first, then replacements take unused names in ID order.
export function directory(staff: Entry[]) {
  const names = new Map<string, string>();
  const owners = new Map<string, string>();
  function available(name: string, id: string) {
    const owner = owners.get(nameKey(name));
    return !owner || owner === id;
  }
  function take(name: string, id: string) {
    names.set(id, name);
    owners.set(nameKey(name), id);
  }
  function suggestion(me: Entry): string {
    const first = me.firstName.trim();
    const initial = [...me.lastName.trim()][0] ?? "";
    for (const value of [first, first + " " + initial]) {
      const name = checkName(value, me, staff);
      if (name && available(name, me.id)) return name;
    }
    // Handles shared initials, single-letter or very long first names.
    for (let i = 1; i <= 9999; i++) {
      const value = checkName("Medic " + i, me, staff);
      if (value && available(value, me.id)) return value;
    }
    throw new Error("No available names");
  }
  for (const row of staff) {
    const name = checkName(row.chosen, row, staff);
    if (name && available(name, row.id)) take(name, row.id);
  }
  for (const row of staff) {
    if (row.chosen !== null && !names.has(row.id)) take(suggestion(row), row.id);
  }
  return { names, available, suggestion };
}
