/**
 * Millstadt EMS Kids Club - safety activity content.
 *
 * Activities are intentionally stored as reusable data objects so the page can
 * be redesigned without scattering mission copy through the component tree.
 */

export type KidsAgeTrack = "Ages 2-5" | "Ages 6-11";

export interface KidsPrintable {
  label: string;
  href: string;
}

export interface KidsActivity {
  id: number;
  slug: string;
  title: string;
  ageTrack: KidsAgeTrack;
  summary: string;
  learn: string;
  helpLevel: "Grown-up led" | "Side-by-side" | "Check-in";
  time: string;
  supplies: string[];
  steps: string[];
  replies?: string[];
  safetyNote: string;
  tags: string[];
  badge: string;
  printable?: KidsPrintable;
  accent: "cyan" | "gold" | "red" | "green" | "blue";
}

export const KIDS_ACTIVITIES: KidsActivity[] = [
  {
    id: 1,
    slug: "meet-the-ambulance",
    title: "Spot the Ambulance",
    ageTrack: "Ages 2-5",
    summary: "Can you find the wheels, lights and doors on an ambulance?",
    learn: "Ambulances bring trained helpers and equipment to sick or hurt people.",
    helpLevel: "Grown-up led",
    time: "5 min",
    supplies: ["Paper", "Crayons"],
    steps: [
      "Draw a big box with a smaller box in front. That’s your ambulance!",
      "Add two wheels and a door. Point to each part.",
      "Draw red and blue lights on top. Make a quiet siren sound together.",
      "Who rides inside? Pretend to be an EMT helping someone who is sick.",
    ],
    safetyNote: "Sirens can be loud. Stay with your grown-up and give the crew room.",
    tags: ["Helper Skills", "Ambulance", "911"],
    badge: "Ambulance Explorer",
    printable: { label: "Print ambulance page", href: "/kids-club/coloring/ambulance-water-tower.pdf" },
    accent: "cyan",
  },
  {
    id: 2,
    slug: "helper-match-game",
    title: "Guess the Helper",
    ageTrack: "Ages 2-5",
    summary: "Listen for clues and guess which helper is talking.",
    learn: "EMTs, paramedics, firefighters, police officers, nurses, and dispatchers all have helping jobs.",
    helpLevel: "Side-by-side",
    time: "5 min",
    supplies: [],
    steps: [
      "Who am I? I drive a fire truck and put out fires.",
      "I answer emergency calls and send help.",
      "I ride in an ambulance and care for people who are hurt.",
      "Trade places. Pick a helper and give your grown-up a clue.",
    ],
    replies: ["A firefighter!", "A dispatcher!", "A paramedic or EMT!", "Great clues, team!"],
    safetyNote: "Name two trusted grown-ups you can ask for help.",
    tags: ["Helper Skills", "Community", "911"],
    badge: "Helper Spotter",
    printable: { label: "Print helper lineup", href: "/kids-club/coloring/emergency-team.pdf" },
    accent: "gold",
  },
  {
    id: 3,
    slug: "teddy-bear-bandage-rescue",
    title: "Teddy’s Rescue",
    ageTrack: "Ages 2-5",
    summary: "Teddy scraped a paw. Can you help your stuffed friend?",
    learn: "Small injuries should be shown to a grown-up before kids try to fix them.",
    helpLevel: "Grown-up led",
    time: "5 min",
    supplies: ["Stuffed toy", "Piece of paper"],
    steps: [
      "Pretend your toy fell down. Which paw got a scrape?",
      "Call out to your grown-up, “Teddy’s hurt! Can you help?”",
      "Fold the paper into a make-believe bandage. Rest it on the paw.",
      "Tell Teddy something kind. What helps you feel better when you get hurt?",
    ],
    safetyNote: "Practice only on a toy. Show a real injury to a grown-up right away.",
    tags: ["First Aid", "Helper Skills"],
    badge: "Bandage Buddy",
    accent: "red",
  },
  {
    id: 4,
    slug: "my-name-and-address-practice",
    title: "The Address Song",
    ageTrack: "Ages 2-5",
    summary: "Turn your address into a tune with your grown-up.",
    learn: "Children can learn their full name, caregiver name, and the basics of where they live.",
    helpLevel: "Grown-up led",
    time: "5 min",
    supplies: [],
    steps: [
      "Pick a favorite tune. Sing your name together.",
      "Clap once for each number in your house number.",
      "Sing your street, apartment number if you have one, and town.",
      "Now say your whole address in a clear speaking voice.",
    ],
    safetyNote: "Practice in private. Share personal details only with trusted grown-ups and emergency helpers.",
    tags: ["911", "Preparedness", "Helper Skills"],
    badge: "Address Ace",
    accent: "green",
  },
  {
    id: 5,
    slug: "when-to-call-911",
    title: "Is It a 911 Emergency?",
    ageTrack: "Ages 2-5",
    summary: "Give a thumbs-up for an emergency and a thumbs-down for an everyday problem.",
    learn: "911 is for real emergencies like serious injury, fire, danger, or someone who cannot wake up.",
    helpLevel: "Grown-up led",
    time: "5 min",
    supplies: [],
    steps: [
      "Your grown-up says, “I spilled my juice.”",
      "“There’s a fire in the house!”",
      "“I lost my sock.”",
      "“Someone fell and won’t wake up!”",
    ],
    replies: [
      "Thumbs down! Ask for a towel.",
      "Thumbs up! Get out, stay out and call 911 from safety.",
      "Thumbs down! Ask for help looking for it.",
      "Thumbs up! Call 911 right away.",
    ],
    safetyNote: "Use your thumbs only. Never dial 911 for practice.",
    tags: ["911", "Emergency", "Decision Skills"],
    badge: "911 Helper",
    accent: "blue",
  },
  {
    id: 6,
    slug: "handwashing-hero",
    title: "The Bubble Song",
    ageTrack: "Ages 2-5",
    summary: "Can you scrub for a whole song and get every finger?",
    learn: "Soap, scrubbing, rinsing, and drying help stop germs from spreading.",
    helpLevel: "Side-by-side",
    time: "5 min",
    supplies: ["Sink", "Soap", "Clean towel"],
    steps: [
      "Get your hands wet with clean running water. Add soap.",
      "Scrub palms, backs, between fingers and under nails for at least 20 seconds. Sing Happy Birthday twice!",
      "Rinse under clean running water. Dry with the towel.",
      "Name two times to wash, like before eating and after using the bathroom.",
    ],
    safetyNote: "Have a grown-up help with the water. Finish washing before touching the screen.",
    tags: ["Hygiene", "Health"],
    badge: "Handwashing Hero",
    accent: "cyan",
  },
  {
    id: 7,
    slug: "helmet-on-ready-to-ride",
    title: "Helmet Mirror Check",
    ageTrack: "Ages 2-5",
    summary: "Watch your reflection and do a three-part helmet check.",
    learn: "A helmet should sit level, feel snug, and be buckled before wheels move.",
    helpLevel: "Side-by-side",
    time: "5 min",
    supplies: ["Bike helmet", "Mirror"],
    steps: [
      "Ask a grown-up to put your bike helmet on you. Is it level and low on your forehead?",
      "Look for the V where the straps meet under each ear.",
      "Have your grown-up buckle the strap and check that the helmet fits snugly.",
      "Point to your helmet and say, “Helmet first, then we ride!”",
    ],
    safetyNote: "A grown-up should check the fit before every ride. Take the helmet off before climbing on playground equipment.",
    tags: ["Bike Safety", "Helmet", "Preparedness"],
    badge: "Helmet Hero",
    accent: "gold",
  },
  {
    id: 8,
    slug: "buckle-up-challenge",
    title: "Teddy’s Road Trip",
    ageTrack: "Ages 2-5",
    summary: "Can Teddy get buckled before your pretend car rolls?",
    learn: "Seat belts and car seats help protect bodies in the car.",
    helpLevel: "Side-by-side",
    time: "5 min",
    supplies: ["Doll or teddy", "Chair"],
    steps: [
      "Choose a pretend destination. The moon? A taco shop?",
      "Sit your toy on the chair. Pretend to buckle the straps. Say “click!”",
      "Wait for your grown-up to check the pretend buckle. Now make engine sounds.",
      "Try a very short trip. Do we buckle up for this one too? Every ride!",
    ],
    safetyNote: "For real rides, a grown-up checks the right seat and buckle for your age and size.",
    tags: ["Car Safety", "Preparedness"],
    badge: "Buckle Boss",
    accent: "red",
  },
  {
    id: 9,
    slug: "crosswalk-color-walk",
    title: "Crosswalk Freeze",
    ageTrack: "Ages 2-5",
    summary: "Make an imaginary street on the floor and play stop and go.",
    learn: "Safe walkers stop, look left-right-left, hold hands, and never run into the street.",
    helpLevel: "Grown-up led",
    time: "5 min",
    supplies: ["Clear floor space"],
    steps: [
      "Pick two sides of the room. The space between them is your pretend street.",
      "Hold a grown-up’s hand. Stop at the edge.",
      "Look left, right and left again. If your grown-up calls “car!” stay put and look again.",
      "When the pretend road is clear, walk across together. Keep looking both ways.",
    ],
    safetyNote: "Play indoors. At a real street, hold your grown-up’s hand and cross together at a safe crossing.",
    tags: ["Pedestrian Safety", "Street Safety"],
    badge: "Crosswalk Captain",
    accent: "green",
  },
  {
    id: 10,
    slug: "medicine-is-not-candy",
    title: "The Stop Hand",
    ageTrack: "Ages 2-5",
    summary: "Practice what to do if you spot something that might be medicine.",
    learn: "Pills, vitamins, cleaners, and unknown items should never be tasted or touched.",
    helpLevel: "Grown-up led",
    time: "5 min",
    supplies: [],
    steps: [
      "Pretend you see something colorful on the floor. Could it be candy? You can’t tell just by looking.",
      "Hold up your hand like a stop sign. Leave it alone.",
      "Step back and say, “I found something! Can you help?”",
      "Pretend it’s by a chair this time. Show your grown-up all three moves.",
    ],
    safetyNote: "Use your imagination. Keep real medicines out of sight and reach, locked away.",
    tags: ["Poison Safety", "Medication", "Helper Skills"],
    badge: "Poison Safety Pal",
    accent: "blue",
  },
  {
    id: 11,
    slug: "feel-better-breathing",
    title: "Smell the Flowers",
    ageTrack: "Ages 2-5",
    summary: "Imagine a garden and practice a calming breath together.",
    learn: "Slow breathing can help children feel steadier while they get a grown-up.",
    helpLevel: "Side-by-side",
    time: "3 min",
    supplies: [],
    steps: [
      "Pick a pretend flower. What color is it?",
      "Breathe in gently, like you’re smelling the flower.",
      "Blow out softly, like you’re sending dandelion seeds into the air.",
      "Tell a grown-up how you feel. Try saying, “I feel scared. Can you stay with me?”",
    ],
    safetyNote: "For worried feelings only. Trouble breathing is an emergency. Call 911 right away.",
    tags: ["Coping Skills", "Helper Skills"],
    badge: "Calm Helper",
    accent: "cyan",
  },
  {
    id: 12,
    slug: "find-the-first-aid-kit",
    title: "First Aid Treasure Hunt",
    ageTrack: "Ages 2-5",
    summary: "Solve three clues with a grown-up. Point to each find and leave it in place.",
    learn: "Knowing where supplies belong can help a family stay prepared.",
    helpLevel: "Grown-up led",
    time: "10 min",
    supplies: [],
    steps: [
      "“Bandages live here.” Ask a grown-up to show you where the first aid kit belongs.",
      "“I light up the dark.” Where does your family keep a flashlight?",
      "“I beep to warn you about smoke.” Point to a smoke alarm from the floor.",
      "Tell your grown-up where each treasure lives. If one was missing, tell your grown-up what you still need.",
    ],
    safetyNote: "Let your grown-up handle supplies. Stay on the floor and keep cabinets closed.",
    tags: ["Preparedness", "First Aid", "Fire Safety"],
    badge: "Ready Kid",
    accent: "gold",
  },
  {
    id: 13,
    slug: "build-a-mini-first-aid-kit",
    title: "Build a Mini First Aid Kit",
    ageTrack: "Ages 6-11",
    summary: "Pack a little pouch together and teach your family where it lives.",
    learn: "Prepared families know where basic supplies are and when to ask for help.",
    helpLevel: "Side-by-side",
    time: "15 min",
    supplies: ["Pouch", "Bandages", "Gauze", "Disposable gloves", "Paper", "Pencil"],
    steps: [
      "Ask a grown-up to set out the sealed supplies. Keep the packages closed.",
      "Match each item to its job. Bandages cover little cuts, gauze covers wounds and gloves protect hands.",
      "Make a First Aid label. Put it in the pouch with the supplies.",
      "Let your grown-up store the kit. Tell someone in your family where to find it.",
    ],
    safetyNote: "Leave medicines and sharp items to grown-ups. A mini kit is only a start.",
    tags: ["First Aid", "Preparedness"],
    badge: "Little Lifesaver",
    accent: "red",
  },
  {
    id: 14,
    slug: "911-script-practice",
    title: "You’re the Caller",
    ageTrack: "Ages 6-11",
    summary: "Role-play a 911 call with a paper phone. Then take a turn as the dispatcher.",
    learn: "Tell the dispatcher where to send help, explain what happened and listen carefully.",
    helpLevel: "Side-by-side",
    time: "10 min",
    supplies: ["Paper", "Pencil"],
    steps: [
      "Draw a pretend phone. Imagine someone has fallen at the park and won’t wake up.",
      "Your grown-up asks, “Where’s the emergency?” Say, “Rainbow Park, by the blue swings on Cloud Street.”",
      "“What happened?” Tell them what you saw. Answer their questions and listen for directions.",
      "Stay on your pretend call until the dispatcher says to hang up. Swap jobs and play again.",
    ],
    safetyNote: "Paper only. Even a real cellphone without service may reach 911. Never dial for practice.",
    tags: ["911", "Communication", "Preparedness"],
    badge: "Dispatcher Partner",
    accent: "cyan",
  },
  {
    id: 15,
    slug: "home-emergency-kit-challenge",
    title: "Power Outage Pack",
    ageTrack: "Ages 6-11",
    summary: "Pick a place to keep family supplies ready for a power outage.",
    learn: "Water, light, food, medication planning, and comfort items help families stay ready.",
    helpLevel: "Side-by-side",
    time: "15 min",
    supplies: ["Bag or bin", "Paper", "Pencil"],
    steps: [
      "Imagine the lights just went out. What would you reach for first?",
      "With a grown-up, check for water, food that keeps, a flashlight, batteries and family contacts.",
      "Add one small comfort item to the bag. List anything your family still needs.",
      "Have your grown-up store the kit and show everyone where to find it.",
    ],
    safetyNote: "A grown-up should manage batteries, medicines and expiration dates.",
    tags: ["Preparedness", "Weather", "Family Safety"],
    badge: "Kit Captain",
    accent: "gold",
  },
  {
    id: 16,
    slug: "bike-and-scooter-safety-check",
    title: "Ready to Ride?",
    ageTrack: "Ages 6-11",
    summary: "Run a safety check before riding your bike or scooter.",
    learn: "Helmet fit, brakes, tires, visibility, and permission matter before every ride.",
    helpLevel: "Side-by-side",
    time: "10 min",
    supplies: ["Bike or scooter", "Helmet"],
    steps: [
      "With a grown-up, check that your helmet sits level and snug. Fasten the straps.",
      "Ask your grown-up to check the brakes, wheels and tires and look for loose parts.",
      "Point out the reflectors. Choose bright clothes so people can see you.",
      "Pick a safe place to ride together and get permission before you go.",
    ],
    safetyNote: "Stay off the bike or scooter if anything needs fixing.",
    tags: ["Bike Safety", "Helmet", "Street Safety"],
    badge: "Ride Inspector",
    accent: "green",
  },
  {
    id: 17,
    slug: "bleeding-basics-press-and-tell",
    title: "Teddy’s First Aid Drill",
    ageTrack: "Ages 6-11",
    summary: "Use a stuffed toy to practice asking for help with a pretend cut.",
    learn: "A grown-up can apply steady pressure to a cut while help is on the way.",
    helpLevel: "Grown-up led",
    time: "10 min",
    supplies: ["Stuffed toy", "Clean cloth"],
    steps: [
      "Pretend Teddy has a cut on one paw. Call for your grown-up right away.",
      "Point to the pretend cut and explain what happened.",
      "On the toy only, lay the cloth over the pretend cut. Press steadily while your grown-up takes over.",
      "Practice saying, “There’s a lot of bleeding. Call 911 now!”",
    ],
    safetyNote: "Use a toy only. Avoid touching anyone else’s blood. For severe bleeding call 911 immediately and follow the dispatcher’s directions.",
    tags: ["First Aid", "Emergency", "Helper Skills"],
    badge: "Press and Tell Pro",
    accent: "red",
  },
  {
    id: 18,
    slug: "poison-proof-the-house",
    title: "The Safe Storage Sketch",
    ageTrack: "Ages 6-11",
    summary: "Design a pretend home where dangerous products stay out of reach.",
    learn: "Cleaning products, pills, chemicals, and unknown liquids can be dangerous.",
    helpLevel: "Side-by-side",
    time: "10 min",
    supplies: ["Paper", "Pencil"],
    steps: [
      "Draw a kitchen and a bathroom. Give each room a cabinet with a lock.",
      "Ask which cabinet could hold medicines and which could hold cleaners, away from food.",
      "Draw each product in its original labeled container, inside the right cabinet.",
      "Explain why a drink bottle would be a dangerous place to store a cleaner.",
    ],
    safetyNote: "Use drawings only. Grown-ups should lock up medicines and cleaners in their original containers.",
    tags: ["Poison Safety", "Medication", "Home Safety"],
    badge: "Safety Designer",
    accent: "blue",
  },
  {
    id: 19,
    slug: "pet-safety-and-dog-bite-prevention",
    title: "Be a Tree",
    ageTrack: "Ages 6-11",
    summary: "Act out three dog encounters without using a real animal.",
    learn: "Give unfamiliar dogs space and stay still if they approach you.",
    helpLevel: "Side-by-side",
    time: "5 min",
    supplies: [],
    steps: [
      "Imagine a strange dog is walking by. Give it room and leave it alone.",
      "What if it comes up to you? Stand still like a tree. Look away from its eyes.",
      "Imagine a dog eating or sleeping. Show your grown-up how you would give it space.",
      "Take turns making up a scene. Ask how to be a safe neighbor to the dog.",
    ],
    safetyNote: "Practice without animals. Tell a grown-up about any bite or scratch right away.",
    tags: ["Animal Safety", "Helper Skills"],
    badge: "Safe Friend",
    accent: "gold",
  },
  {
    id: 20,
    slug: "smoke-alarm-and-exit-map-mission",
    title: "Draw a Fire Escape Map",
    ageTrack: "Ages 6-11",
    summary: "Chart your exits and mark the spot where everyone will meet outside.",
    learn: "Get out, stay out, and call 911 from a safe place.",
    helpLevel: "Side-by-side",
    time: "20 min",
    supplies: ["Paper", "Pencil"],
    steps: [
      "Draw each room with its doors and windows.",
      "Ask your grown-up to help find two ways out of each room. Make sure the exits are clear.",
      "Circle a safe meeting place outside, away from the building.",
      "Practice the escape plan together. Meet outside and count everyone.",
    ],
    safetyNote: "In a real fire, get out, stay out and call 911 from safety. Never go back inside.",
    tags: ["Fire Safety", "911", "Preparedness"],
    badge: "Exit Planner",
    accent: "red",
  },
  {
    id: 21,
    slug: "weather-watch-mission",
    title: "Tornado Watch or Warning?",
    ageTrack: "Ages 6-11",
    summary: "Play weather reporter and practice your family’s tornado plan on a calm day.",
    learn: "A tornado watch means get ready. A tornado warning means take shelter now.",
    helpLevel: "Side-by-side",
    time: "10 min",
    supplies: [],
    steps: [
      "With a grown-up, name your tornado shelter in a sturdy building, like a basement or a small inside room on the lowest floor, away from windows.",
      "Your reporter says, “Practice tornado watch!” Get ready and check your plan.",
      "Now they say, “Practice tornado warning!” Go straight to shelter together.",
      "Trade roles. Explain which message means to take shelter right away.",
    ],
    safetyNote: "This plan is for tornadoes. A mobile home is unsafe during a tornado. Plan ahead with a grown-up to reach sturdy shelter in time.",
    tags: ["Weather", "Preparedness"],
    badge: "Weather Watcher",
    accent: "blue",
  },
  {
    id: 22,
    slug: "germ-detective-challenge",
    title: "Germ Detectives",
    ageTrack: "Ages 6-11",
    summary: "Trace a pretend germ’s journey around the room with a pencil.",
    learn: "Germs can travel on hands and objects. Washing hands helps stop them from spreading.",
    helpLevel: "Side-by-side",
    time: "10 min",
    supplies: ["Paper", "Pencil", "Sink", "Soap", "Clean towel"],
    steps: [
      "Draw a hand with a pretend germ on it. Give your germ a silly name.",
      "Imagine touching a doorknob, then a pencil. Draw arrows showing where the germ could go.",
      "Draw a big X where washing your hands could interrupt its trip.",
      "Wash your hands. Scrub all over with soap for at least 20 seconds, then rinse and dry.",
    ],
    safetyNote: "Finish washing and drying your hands before checking off the last step.",
    tags: ["Hygiene", "Health"],
    badge: "Germ Detective",
    accent: "green",
  },
  {
    id: 23,
    slug: "safe-walker-mission",
    title: "The Tricky Crossing",
    ageTrack: "Ages 6-11",
    summary: "Take turns being a walker and a car on a pretend street indoors.",
    learn: "Safe walkers stop, look, listen, stay visible, and avoid distractions near roads.",
    helpLevel: "Side-by-side",
    time: "10 min",
    supplies: ["Clear floor space"],
    steps: [
      "Pick a line on the floor as your curb. Your grown-up plays a slow-moving car.",
      "Stop at the curb. Look left, right and left again. Listen for traffic.",
      "Have the pretend car turn the corner. Wait until the way is clear and look again.",
      "Walk across, still looking around. Switch roles and try again.",
    ],
    safetyNote: "Practice indoors. Cross real streets at a safe crossing with a grown-up.",
    tags: ["Pedestrian Safety", "Street Safety"],
    badge: "Safe Walker",
    accent: "cyan",
  },
  {
    id: 24,
    slug: "junior-ems-explorer-challenge",
    title: "What’s in the Ambulance?",
    ageTrack: "Ages 6-11",
    summary: "Solve three gear riddles and invent a fourth for your grown-up.",
    learn: "Each tool helps the crew with a different job.",
    helpLevel: "Side-by-side",
    time: "5 min",
    supplies: [],
    steps: [
      "“I cover the crew’s hands. The crew puts on a fresh pair for each patient.”",
      "“I have two earpieces and help the crew listen to a heartbeat.”",
      "“I’m a bed that rolls. The crew uses me to help people who can’t walk.”",
      "Choose a piece of gear. Act out its job and see if your grown-up can guess it.",
    ],
    replies: ["Gloves!", "A stethoscope!", "A stretcher!", "Mystery solved!"],
    safetyNote: "Play pretend. Leave real medical equipment to trained helpers.",
    tags: ["Ambulance", "Helper Skills", "First Aid"],
    badge: "Junior EMS Explorer",
    printable: { label: "Print crew page", href: "/kids-club/coloring/full-crew.pdf" },
    accent: "gold",
  },
];

export const AGE_TRACKS: KidsAgeTrack[] = ["Ages 2-5", "Ages 6-11"];

export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export const MONTHLY_FEATURED_SLUGS = [
  "my-name-and-address-practice",
  "911-script-practice",
  "buckle-up-challenge",
  "bike-and-scooter-safety-check",
  "meet-the-ambulance",
  "germ-detective-challenge",
  "home-emergency-kit-challenge",
  "safe-walker-mission",
  "smoke-alarm-and-exit-map-mission",
  "weather-watch-mission",
  "medicine-is-not-candy",
  "find-the-first-aid-kit",
];

export const BADGES = [
  "911 Helper",
  "Handwashing Hero",
  "Helmet Hero",
  "Little Lifesaver",
  "Ready Kid",
  "Ambulance Explorer",
];

export const ACTIVITY_TAGS = Array.from(
  new Set(KIDS_ACTIVITIES.flatMap((activity) => activity.tags)),
).sort();

/**
 * Backward-compatible monthly grouping for older imports. Each month receives
 * one younger-track and one older-track mission.
 */
export const ACTIVITIES_BY_MONTH = MONTHLY_FEATURED_SLUGS.map((slug) => {
  const featured = KIDS_ACTIVITIES.find((activity) => activity.slug === slug);
  const alternateTrack: KidsAgeTrack = featured?.ageTrack === "Ages 2-5" ? "Ages 6-11" : "Ages 2-5";
  const alternate = KIDS_ACTIVITIES.find(
    (activity) => activity.ageTrack === alternateTrack && activity.slug !== slug,
  );
  return [featured, alternate].filter(Boolean) as KidsActivity[];
});

export interface ColoringPage {
  slug: string;        // file basename in /public/kids-club/coloring/ (.png thumb + .pdf print)
  title: string;
  orientation: "portrait" | "landscape";
}

/**
 * Coloring pages drawn for the Millstadt EMS Kids Club. Each has a web preview
 * (<slug>.png) and a print-ready letter-size PDF (<slug>.pdf) in
 * /public/kids-club/coloring/. To add more: drop the files in that folder and
 * add a line here.
 */
export const COLORING_PAGES: ColoringPage[] = [
  { slug: "ems-crest",             title: "Millstadt EMS Crest",        orientation: "portrait" },
  { slug: "kids-club-logo",        title: "Millstadt EMS Kids Club",    orientation: "landscape" },
  { slug: "our-station",           title: "Millstadt Water Tower",      orientation: "landscape" },
  { slug: "whole-fleet",           title: "The Whole Crew",             orientation: "landscape" },
  { slug: "air-care-fleet",        title: "Air-Care & the Fleet",       orientation: "landscape" },
  { slug: "ready-to-roll",         title: "Ready to Roll",              orientation: "landscape" },
  { slug: "full-crew",             title: "Full Response Crew",         orientation: "landscape" },
  { slug: "air-care-landing",      title: "Air-Care Landing",           orientation: "portrait" },
  { slug: "at-the-hospital",       title: "At the Hospital",            orientation: "portrait" },
  { slug: "emergency-team",        title: "Emergency Team Lineup",      orientation: "landscape" },
  { slug: "station-lineup",        title: "Station Lineup",             orientation: "landscape" },
  { slug: "three-ambulances",      title: "Three Ambulances",           orientation: "landscape" },
  { slug: "ambulance-water-tower", title: "Ambulance & Water Tower",    orientation: "landscape" },
  { slug: "ballpark",              title: "Millstadt Splash Pad",       orientation: "landscape" },
  { slug: "ambulance-duo",         title: "Ambulance Duo",              orientation: "landscape" },
  { slug: "ambulance-back",        title: "Back of the Ambulance",      orientation: "landscape" },
];

/** Safety links shown on the Kids Club page. */
export const PARTNER_LINKS = [
  {
    name: "Sparky.org Games & Activities",
    href: "https://sparky.org/activities",
    desc: "Fire-safety games, videos, and printable activities from Sparky.org.",
  },
  {
    name: "Sesame Workshop fire safety poster",
    href: "https://sesameworkshop.org/resources/what-to-do-in-a-fire-for-children-notice-get-low-and-go/",
    desc: "Practice getting out safely with a grown-up.",
  },
];
