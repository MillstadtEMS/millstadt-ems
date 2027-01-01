import { menu as clearMenu, title as clearTitle } from "@/lib/games/in-the-clear/copy";
import Poster from "@/components/epi-route/Poster";
import { GAME_NAME, GAME_PATH } from "@/lib/epi-route/config";
import Brand from "@/components/ems-arcade/Brand";
import Tiles from "@/components/ems-arcade/Tiles";
import { extra } from "@/components/ems-arcade/copy";
import { titles } from "@/lib/ems-arcade/rules";
import { getSeasonalThemePublicConfig } from "@/lib/seasonal/themes";
import styles from "./arcade.module.css";
import Image from "next/image";
import Link from "next/link";
import { Play } from "lucide-react";
import { fullTitle, title } from "@/lib/games/medic-munch/copy";

export const metadata = {
  title: "Games",
  description: "Play Pack the Rig, Code Word, Crossword to the Rescue, Ready, Set, Safe! Bingo, Gear Match, Millstadt EMS: Spot the Difference, District 39: Emergency Response, Millstadt EMS Drone Simulator, Code 3 Soccer, First Responder Smash Tennis, Millstadt Backroads, Rig Vault, Find the Rig, Chief on Duty, Code 3 Knockout, Germ Invaders: Ambulance Defense, Rescue Roll, Station Bowl, First Responder Pinball, Medics vs Nurses, " + clearTitle + ", Millstadt Kart Rush, First Response Cup, Redline EMS, Escape the Ambulance, Code 3 Jam, Code 3 Ice, Code 3 Blitz, Code 3 SlugFest, Metro East First Responder Golf, Code 3 Rush, Code Yellow: Millstadt Medic, Siren Run, " + GAME_NAME + ", " + titles["stand-clear"] + ", " + titles["scene-safe"] + " and " + fullTitle + ", try the Lead II by Ten Eight cardiac monitor simulator or visit Kids Club for 68 family games.",
};

export default function GamesPage() {
  const winter = getSeasonalThemePublicConfig().initialTheme === "winter";
  const game = "scene-safe";
  return (
    <div className="mx-auto max-w-5xl px-4 pt-5 pb-28 sm:px-8 md:py-12">
      <h1 className="mb-5 flex items-center gap-3 text-3xl font-black sm:text-4xl">
        <span className={styles.brand}><Brand /></span> EMS Arcade
      </h1>
      <Link href="/games/emergency-response-39" data-snow-own-click="" prefetch={false} aria-label="Play District 39: Emergency Response"
        className={styles.scene}>
        <Image src="/games/street-shift/cover.webp" width={1920} height={1080}
          alt="Millstadt ambulance M3935 in District 39: Emergency Response"
          sizes="(max-width: 719px) 100vw, 426px" loading="eager" className="h-full w-full object-contain" />
        <div>
          <h2>District 39: Emergency Response</h2>
          <p>Take M3935 out of the station and explore Millstadt. Can you find the firehouse, Circle K and Casey’s with the route guide off?</p>
          <span><Play size={19} aria-hidden /> Play District 39</span>
          <small>Drive with touch, a keyboard or a controller. The game map is for practice only.</small>
        </div>
      </Link>
      <a href="/games/drone-simulator/index.html" data-snow-own-click="" aria-label="Play Drone Simulator" className={styles.scene}>
        <Image src="/games/drone-simulator/cover.webp" width={1280} height={720}
          alt="A drone approaching a training ring over Millstadt"
          sizes="(max-width: 719px) 100vw, 426px" unoptimized className="h-full w-full object-contain" />
        <div>
          <h2>Millstadt EMS Drone Simulator</h2>
          <p>Learn to hover, fly through rings and land at Rocket Park. Then explore Millstadt on foot and find all 45 drones.</p>
          <span><Play size={19} aria-hidden /> Play Drone Simulator</span>
          <small>Fly with touch, a keyboard or an Xbox controller. Choose Beginner or Advanced in free flight.</small>
        </div>
      </a>
      <a id="soccer" href="/games/responder-sports/index.html#soccer" data-snow-own-click="" aria-label="Play Code 3 Soccer" className={styles.scene}>
        <Image src="/games/responder-sports/soccer.webp" width={1672} height={941}
          alt="A Millstadt EMS player races a firefighter and a Dalmatian to the ball"
          sizes="(max-width: 719px) 100vw, 426px" unoptimized className="h-full w-full object-cover object-[83%_center]" />
        <div>
          <h2>Code 3 Soccer</h2>
          <p>Pick one of 33 local teams for a 5-on-5 match. Chase the cup or take on the keeper in a penalty shootout.</p>
          <span><Play size={19} aria-hidden /> Play soccer</span>
          <small>One to four players. Play with touch, a keyboard or controllers.</small>
        </div>
      </a>
      <a id="tennis" href="/games/responder-sports/index.html#tennis" data-snow-own-click="" aria-label="Play First Responder Smash Tennis" className={styles.scene}>
        <Image src="/games/responder-sports/tennis.webp" width={1672} height={941}
          alt="A Millstadt medic and a firefighter rally on the tennis court"
          sizes="(max-width: 719px) 100vw, 426px" unoptimized className="h-full w-full object-cover object-[83%_center]" />
        <div>
          <h2>First Responder Smash</h2>
          <p>Play singles or doubles on four Millstadt courts. Charge a Siren Serve in the tournament or try to hit a moving target in ten serves.</p>
          <span><Play size={19} aria-hidden /> Play tennis</span>
          <small>One to four players. Play with touch, a keyboard or controllers.</small>
        </div>
      </a>
      <a href="/games/rig-vault/index.html" data-snow-own-click="" aria-label="Play Rig Vault" className={styles.scene}>
        <Image src="/games/rig-vault/assets/cover.webp" width={1440} height={900}
          alt="Millstadt Medic 3935 and two Rig Vault collector boxes in the station bay"
          sizes="(max-width: 719px) 100vw, 426px" unoptimized className="h-full w-full object-contain" />
        <div>
          <h2>Rig Vault</h2>
          <p>Swipe to open a free box. Collect 5,048 trading cards, explore real fleet photos and find all 42 Millstadt Legends across EMS, Fire and Police.</p>
          <span><Play size={19} aria-hidden /> Play Rig Vault</span>
          <small>Your garage saves on this device. No purchases or cash value.</small>
        </div>
      </a>
      <a id="pack-the-rig" href="/games/pack-the-rig/index.html" data-snow-own-click="" aria-label="Play Pack the Rig" className={styles.scene}>
        <Image src="/games/pack-the-rig/cover.webp" width={1200} height={840}
          alt="Pack the Rig with Millstadt EMS Medic 3935 and seven pieces of gear"
          sizes="(max-width: 719px) 100vw, 426px" unoptimized className="h-full w-full object-contain" />
        <div>
          <h2>Pack the Rig</h2>
          <p>Can you fit a stretcher between two trauma bags? Turn and drop gear to stock each row.</p>
          <span><Play size={19} aria-hidden /> Play Pack the Rig</span>
          <small>Touch or keyboard. Relaxed mode keeps a steady pace.</small>
        </div>
      </a>
      <a id="code-word" href="/games/code-word/index.html" data-snow-own-click="" aria-label="Play Code Word" className={styles.scene}>
        <Image src="/games/code-word/cover.webp" width={1200} height={840}
          alt="Medic 3935 beside a five-letter word puzzle"
          sizes="(max-width: 719px) 100vw, 426px" unoptimized className="h-full w-full object-contain" />
        <div>
          <h2>Code Word</h2>
          <p>Crack the daily five-letter code in six tries. A hint gives you the clue.</p>
          <span><Play size={19} aria-hidden /> Play Code Word</span>
          <small>Share a spoiler-free score or play a practice round.</small>
        </div>
      </a>
      <a id="crossword-to-the-rescue" href="/games/crossword-to-the-rescue/index.html" data-snow-own-click="" aria-label="Play Crossword to the Rescue" className={styles.scene}>
        <Image src="/games/crossword-to-the-rescue/cover.webp" width={1200} height={840}
          alt="Medic 3935 beside the numbered crossword grid"
          sizes="(max-width: 719px) 100vw, 426px" unoptimized className="h-full w-full object-contain" />
        <div>
          <h2>Crossword to the Rescue</h2>
          <p>Follow 17 clues across and down. Pick up where you left off or print a copy.</p>
          <span><Play size={19} aria-hidden /> Play Crossword to the Rescue</span>
          <small>Includes a separate answer key.</small>
        </div>
      </a>
      <a id="ready-set-safe-bingo" href="/games/ready-set-safe-bingo/index.html" data-snow-own-click="" aria-label="Play Ready, Set, Safe! Bingo" className={styles.scene}>
        <Image src="/games/ready-set-safe-bingo/cover.webp" width={1200} height={840}
          alt="A five-by-five safety card alongside Medic 3935"
          sizes="(max-width: 719px) 100vw, 426px" unoptimized className="h-full w-full object-contain" />
        <div>
          <h2>Ready, Set, Safe! Bingo</h2>
          <p>Get five in a row or go for Blackout. Never call 911 to practice or to fill a square.</p>
          <span><Play size={19} aria-hidden /> Play Ready, Set, Safe! Bingo</span>
          <small>Play on screen or print 1, 4 or 30 cards.</small>
        </div>
      </a>
      <a id="gear-match" href="/games/gear-match/index.html" data-snow-own-click="" aria-label="Play Gear Match" className={styles.scene}>
        <Image src="/games/gear-match/cover.webp" width={1200} height={840}
          alt="Medic 3935 and illustrated equipment cards"
          sizes="(max-width: 719px) 100vw, 426px" unoptimized className="h-full w-full object-contain" />
        <div>
          <h2>Gear Match</h2>
          <p>Turn over two cards at a time. Match pictures or pair each piece of gear with its job.</p>
          <span><Play size={19} aria-hidden /> Play Gear Match</span>
          <small>Choose 6, 8 or 12 pairs. Turn on More time for a longer look.</small>
        </div>
      </a>
      <a id="spot-the-difference" href="/games/spot-the-difference/index.html" data-snow-own-click="" aria-label="Play Millstadt EMS: Spot the Difference" className={styles.scene}>
        <Image src="/games/spot-the-difference/art/station.webp" width={1536} height={1024}
          alt="A Millstadt EMS crew checking a yellow ambulance and stretcher outside the station"
          sizes="(max-width: 719px) 100vw, 426px" unoptimized className="h-full w-full object-cover" />
        <div>
          <h2>Millstadt EMS: Spot the Difference</h2>
          <p>Can you spot five changes? Help the crew get ready, explore Millstadt and earn a Junior EMS Helper certificate.</p>
          <span><Play size={19} aria-hidden /> Play Spot the Difference</span>
          <small>Ages 5–10. Play with pictures, read-aloud lessons and unlimited hints.</small>
        </div>
      </a>
      <a href="/games/find-the-rig/index.html" data-snow-own-click="" aria-label="Play Find the Rig" className={styles.scene}>
        <Image src="/games/find-the-rig/assets/cover.webp" width={1200} height={675}
          alt="An ambulance hidden in a busy Millstadt scene"
          sizes="(max-width: 719px) 100vw, 426px" unoptimized className="h-full w-full object-contain" />
        <div>
          <h2>Find the Rig</h2>
          <p>Can you spot the right ambulance among the look-alikes? Zoom in to check the stripes and unit numbers across 100 crowded scenes.</p>
          <span><Play size={19} aria-hidden /> Play Find the Rig</span>
          <small>Use a mouse or touch. Play with or without a timer. Stars save on this device.</small>
        </div>
      </a>
      <a href="/games/chief-on-duty/index.html" data-snow-own-click="" aria-label="Play Chief on Duty" className={styles.scene}>
        <Image src="/games/chief-on-duty/cover.webp" width={1440} height={810}
          alt="The Chief, a kid and Biscuit the Dalmatian outside the station with Millstadt’s Tin Man water tower and two ambulances"
          sizes="(max-width: 719px) 100vw, 426px" unoptimized className="h-full w-full object-contain" />
        <div>
          <h2>Chief on Duty</h2>
          <p>Roam the Millstadt base as the Chief or the kid. Play together on Wi-Fi, call Biscuit for backup or race toy Medic 3935 to the Tin Man water tower.</p>
          <span><Play size={19} aria-hidden /> Play Chief on Duty</span>
          <small>Play solo or with 2–4 players on the same Wi-Fi. Everyone picks Chief or Kid.</small>
        </div>
      </a>
      <a href="/games/code-3-knockout/index.html" data-snow-own-click="" aria-label="Play Code 3 Knockout" className={styles.scene}>
        <Image src="/games/code-3-knockout/cover.webp" width={1536} height={864}
          alt="Police and Fire boxers face off beneath the Millstadt water tower"
          sizes="(max-width: 719px) 100vw, 426px" unoptimized className="h-full w-full object-contain" />
        <div>
          <h2>Code 3 Knockout</h2>
          <p>Box for Police or Fire, from Firemen’s Park to the title bout under Millstadt’s water tower. Dodge, counter and charge your signature punch.</p>
          <span><Play size={19} aria-hidden /> Play Code 3 Knockout</span>
          <small>Choose from 12 fighters or try the 40-second Mitt Rush challenge. Play with touch, keyboard, controller or arcade stick.</small>
        </div>
      </a>
      <a href="/games/germ-invaders/index.html" data-snow-own-click="" aria-label="Play Germ Invaders: Ambulance Defense" className={styles.scene}>
        <Image src="/games/germ-invaders/cover.webp" width={1440} height={810}
          alt="Medic 3935 defends the Millstadt skyline from three goofy pixel germs"
          sizes="(max-width: 719px) 100vw, 426px" unoptimized className="h-full w-full object-contain" />
        <div>
          <h2>Germ Invaders: Ambulance Defense</h2>
          <p>Drive Medic 3935, match soap, ice and water to the invaders, and take on King Sneeze. Answer a safety question between waves for an extra life.</p>
          <span><Play size={19} aria-hidden /> Play Germ Invaders</span>
          <small>One or two players on this device. Use touch, a keyboard, a gamepad or an arcade stick.</small>
        </div>
      </a>
      <a href="/games/first-responder-pinball/index.html" data-snow-own-click="" aria-label="Play First Responder Pinball" className={styles.scene}>
        <Image src="/games/first-responder-pinball/cover.webp" width={1440} height={900}
          alt="Millstadt emergency vehicles on the District 39 pinball tables"
          sizes="(max-width: 719px) 100vw, 426px" unoptimized className="h-full w-full object-contain" />
        <div>
          <h2>District 39: First Responder Pinball</h2>
          <p>Take the hospital ramp, raise the aerial or start a pursuit. Finish a mission for each department on All Call to release six balls at once.</p>
          <span><Play size={19} aria-hidden /> Play pinball</span>
          <small>Four tables. Play solo, pass one device or connect up to four players on the same Wi-Fi.</small>
        </div>
      </a>
      <a href="/games/rescue-roll/index.html" data-snow-own-click="" aria-label="Play Rescue Roll" className={styles.scene}>
        <Image src="/games/rescue-roll/cover.webp" width={1440} height={900}
          alt="Medic 3935, Engine 3910 and police balls on the Rescue Roll lane"
          sizes="(max-width: 719px) 100vw, 426px" unoptimized className="h-full w-full object-contain" />
        <div>
          <h2>Rescue Roll</h2>
          <p>Pick a Millstadt rig and roll nine balls up the ramp. Bank one into a 100-point corner or challenge a friend on the same Wi-Fi.</p>
          <span><Play size={19} aria-hidden /> Play Rescue Roll</span>
          <small>Play solo, share a device or connect two devices. Use touch, a mouse, a keyboard or a controller.</small>
        </div>
      </a>
      <a href="/games/station-bowl/index.html" data-snow-own-click="" aria-label="Play Station Bowl"
        className={styles.scene}>
        <Image src="/games/station-bowl/cover.webp" width={1536} height={864}
          alt="Medic 3935, Engine 3911 and Millstadt Police bowling balls at Millstadt Lanes"
          sizes="(max-width: 719px) 100vw, 426px" className="h-full w-full object-contain" />
        <div>
          <h2>Station Bowl</h2>
          <p>Bowl ten frames or take the Night Shift. Hit gold pins on six calls and send Medic 3935, Fire and Police down the lane together.</p>
          <span><Play size={19} aria-hidden /> Play Station Bowl</span>
          <small>Solo, computer, up to four on one screen or two on Wi-Fi.</small>
        </div>
      </a>
      <Link href="/games/medics-vs-nurses" data-snow-own-click="" prefetch={false} aria-label="Play Medics vs Nurses"
        className={styles.scene}>
        <Image src="/games/medics-vs-nurses/cover.webp" width={1672} height={941}
          alt="A Millstadt medic flings a backboard at a sleepy nurse’s clipboard."
          sizes="(max-width: 719px) 100vw, 426px" loading="eager" className="h-full w-full object-contain" />
        <div>
          <h2>Medics vs Nurses</h2>
          <p>The night shift wants coffee. Your job is to hold the ambulance bay! Save cash, sling backboards and fix barricades before the nurses break through. Answer Dr. Hsu’s questions for bonus cash.</p>
          <span><Play size={19} aria-hidden /> Play Medics vs Nurses</span>
          <small>Six rounds, three waves each, then endless Overtime. Play with touch, mouse, keyboard or a controller.</small>
        </div>
      </Link>
      <Link href="/games/in-the-clear" data-snow-own-click="" prefetch={false} aria-label={clearMenu.play}
        className={styles.scene}>
        <Image src="/games/in-the-clear/cover.webp" width={1672} height={941} alt={clearMenu.alt}
          sizes="(max-width: 719px) 100vw, 426px" loading="eager" className="h-full w-full object-cover object-center" />
        <div>
          <h2>{clearTitle}</h2>
          <p>{clearMenu.description}</p>
          <span><Play size={19} aria-hidden /> {clearMenu.play}</span>
          <small>{clearMenu.controls}</small>
        </div>
      </Link>
      <a href="/games/millstadt-backroads/index.html" data-snow-own-click="" aria-label="Play Millstadt Backroads" className={styles.scene}>
        <Image src="/games/millstadt-backroads/cover.webp" width={1440} height={810}
          alt="Four quad riders lined up at the Turnrow Circuit starting gate"
          sizes="(max-width: 719px) 100vw, 426px" unoptimized className="h-full w-full object-cover object-center" />
        <div>
          <h2>Millstadt Backroads</h2>
          <p>Choose a sport quad, a utility ATV or a dirt bike. Explore 22 jumps in Free Ride, race three rivals at Turnrow or chase a freestyle medal.</p>
          <span><Play size={19} aria-hidden /> Play Millstadt Backroads</span>
          <small>Ride with touch, a keyboard or a controller.</small>
        </div>
      </a>
      <Link href="/games/kart-rush" data-snow-own-click="" prefetch={false} aria-label="Play Millstadt Kart Rush"
        className={styles.scene}>
        <Image src="/games/kart-rush/assets/cover.webp" width={1672} height={941}
          alt="Ambulance and police karts racing past Millstadt’s Tin Man water tower"
          sizes="(max-width: 719px) 100vw, 426px" loading="eager" className="h-full w-full object-cover object-[79%_center]" />
        <div>
          <h2>Millstadt Kart Rush</h2>
          <p>Pick one of 13 EMS and police drivers. Drift past the Tin Man against seven rivals in Quick Race, chase the Millstadt Cup across five courses or beat your best in Time Trial.</p>
          <span><Play size={19} aria-hidden /> Play Millstadt Kart Rush</span>
          <small>Fictional closed courses follow real Millstadt streets. Play with touch, tilt steering, keyboard or a controller. Records stay on this device.</small>
        </div>
      </Link>
      <a href="/games/first-response-cup/index.html" data-snow-own-click="" aria-label="Play First Response Cup" className={styles.scene}>
        <Image src="/games/first-response-cup/cover.webp" width={1672} height={941}
          alt="Millstadt Medic 3935 leads the pack around a banked turn under the Gateway Arch at sunset"
          sizes="(max-width: 719px) 100vw, 426px" unoptimized className="h-full w-full object-cover" />
        <div>
          <h2>First Response Cup</h2>
          <p>Race any of the 37 Redline EMS rigs on ten tracks, starting at Gateway Regional. Draft behind a rival and make your move on the last turn.</p>
          <span><Play size={19} aria-hidden /> Play First Response Cup</span>
          <small>Race with touch, a keyboard or a controller. Cup progress and best laps save on this device.</small>
        </div>
      </a>
      <Link href="/games/redline" data-snow-own-click="" prefetch={false} aria-label="Play Redline EMS"
        className={styles.scene}>
        <Image src="/games/redline/cover.webp" width={1320} height={900} alt="Millstadt EMS racing at sunset by the water tower"
          sizes="(max-width: 719px) 100vw, 426px" loading="eager" className="h-full w-full object-cover" />
        <div>
          <h2>Redline EMS</h2>
          <p>Pick a Millstadt rig, launch on green and time your shifts. Take on 31 rivals in Quick Race or chase the Millstadt Cup from Route 163 to the Gateway Arch and back to Route 158.</p>
          <span><Play size={19} aria-hidden /> Play Redline EMS</span>
          <small>Fictional closed courses. Play with touch, keyboard or a controller. Garage upgrades save on this device.</small>
        </div>
      </Link>
      <Link href="/games/escape-the-ambulance" data-snow-own-click="" prefetch={false} aria-label="Play Escape the Ambulance"
        className={styles.scene}>
        <Image src="/games/escape-ambulance/cover.webp" width={1672} height={941} alt="Patch with a magnifying glass and a golden key beside M3935"
          sizes="(max-width: 719px) 100vw, 426px" loading="eager" className="h-full w-full object-cover object-right" />
        <div>
          <h2>Escape the Ambulance</h2>
          <p>Patch needs a detective! Search M3935 for clues, piece together Millstadt and find the golden key. Can you spot all six hidden paw prints?</p>
          <span><Play size={19} aria-hidden /> Play Escape the Ambulance</span>
          <small>Play together with touch, mouse, keyboard or controller. Take your time and ask Patch for a hint anytime.</small>
        </div>
      </Link>
      <a href="/games/code-3-jam/index.html" data-snow-own-click="" aria-label="Play Code 3 Jam" className={styles.scene}>
        <Image src="/games/code-3-jam/cover.webp" width={1672} height={941}
          alt="Number 39 slams a basketball through a shattering backboard"
          sizes="(max-width: 719px) 100vw, 426px" unoptimized className="h-full w-full object-contain" />
        <div>
          <h2>Code 3 Jam</h2>
          <p>Play two-on-two basketball. Quick play starts on Rookie, with 20 seconds to shoot. Get close to the hoop and tap Shoot to dunk.</p>
          <span><Play size={19} aria-hidden /> Play Code 3 Jam</span>
          <small>Choose Pro in Set up game for a tougher match. Play with up to four players on one screen or over local Wi-Fi.</small>
        </div>
      </a>
      <a href="/games/code-3-ice/index.html" data-snow-own-click="" aria-label="Play Code 3 Ice" className={styles.scene}>
        <Image src="/games/code-3-ice/cover.webp" width={1440} height={900}
          alt="Number 39 skating through a spray of ice with the puck"
          sizes="(max-width: 719px) 100vw, 426px" unoptimized className="h-full w-full object-contain" />
        <div>
          <h2>Code 3 Ice</h2>
          <p>Play three-on-three hockey. Rookie gives you more time to grab the puck and helps you aim. Switch to Pro for a faster match.</p>
          <span><Play size={19} aria-hidden /> Play Code 3 Ice</span>
          <small>Play solo, share a screen with up to four players or host a match on your own network.</small>
        </div>
      </a>
      <a href="/games/code-3-blitz/index.html" data-snow-own-click="" aria-label="Play Code 3 Blitz" className={styles.scene}>
        <Image src="/games/code-3-blitz/cover.webp" width={1672} height={941}
          alt="Millstadt EMS number 39 carries the ball under the stadium lights"
          sizes="(max-width: 719px) 100vw, 426px" unoptimized className="h-full w-full object-contain" />
        <div>
          <h2>Code 3 Blitz</h2>
          <p>Play seven-on-seven football under the Tin Man. On Rookie, take your time picking a play and let run assist carry you upfield.</p>
          <span><Play size={19} aria-hidden /> Play Code 3 Blitz</span>
          <small>Try Pro for a tougher defense or take turns in Tower Rush. Play with up to four players on one screen or a local network.</small>
        </div>
      </a>
      <a href="/games/code-3-slugfest/index.html" data-snow-own-click="" aria-label="Play Code 3 SlugFest" className={`${styles.scene} ${styles.slugfest}`}>
        <figure>
          <div>
            <Image src="/games/code-3-slugfest/cover.webp" width={1672} height={941}
              alt="A Millstadt EMS batter in black and yellow holding a maple bat"
              sizes="(max-width: 719px) 173vw, 740px" unoptimized />
            <Image src="/assets/logos/slugfest-millstadt-ems.png" width={384} height={384} alt="" unoptimized />
            <Image src="/assets/logos/slugfest-millstadt-ems.png" width={384} height={384} alt="" unoptimized />
          </div>
        </figure>
        <div>
          <h2>Code 3 SlugFest</h2>
          <p>Play five innings at Tuffy Mueth Field or enter the Home Run Derby. Pick your pitch, time your swing and climb the fence to steal a home run.</p>
          <span><Play size={19} aria-hidden /> Play SlugFest</span>
          <small>One to four players with touch, keyboard, gamepads or arcade sticks.</small>
        </div>
      </a>
      <a href="/games/metro-east-golf/index.html" data-snow-own-click="" aria-label="Play Metro East First Responder Golf" className={styles.scene}>
        <Image src="/games/metro-east-golf/cover.webp" width={1152} height={648}
          alt="A Millstadt EMS golfer lines up a shot over the lake at Triple Lakes"
          sizes="(max-width: 719px) 100vw, 426px" unoptimized className="h-full w-full object-contain" />
        <div>
          <h2>Metro East First Responder Golf</h2>
          <p>Fly over Triple Lakes in Millstadt or Elmwood in Belleville. Pick a local crew and play any of 27 holes, chase a round record or take on Ring Rush.</p>
          <span><Play size={19} aria-hidden /> Play Golf</span>
          <small>Play 1, 3, 9 or 18 holes with touch, a keyboard or a controller.</small>
        </div>
      </a>
      <a href="/games/code-3-rush/index.html" data-snow-own-click="" aria-label="Play Code 3 Rush"
        className={styles.scene}>
        <Image src="/games/code-3-rush/cover.webp" width={1600} height={900}
          alt="Millstadt Medic 3935 on the Code 3 Rush course at sunset"
          sizes="(max-width: 719px) 100vw, 426px" className="h-full w-full object-contain" />
        <div>
          <h2>Code 3 Rush</h2>
          <p>Take Medic 3935, Engine 3910 or a police Interceptor to Rocket Park. Dodge rolling tires and work zones, hit the air horn to clear traffic and collect repair kits along the way.</p>
          <span><Play size={19} aria-hidden /> Play Code 3 Rush</span>
          <small>Play solo or race a friend on the same Wi-Fi. Use touch, a keyboard or a controller.</small>
        </div>
      </a>
      <a href="/games/code-yellow.html" data-snow-own-click="" aria-label="Play Code Yellow: Millstadt Medic" className={styles.scene}>
        <Image src="/games/code-yellow-cover.png" width={300} height={270} unoptimized
          alt="A pixel art medic jumps past the Goose King outside the Millstadt ambulance bay."
          className="h-full w-full object-cover [image-rendering:pixelated]" />
        <div>
          <h2>Code Yellow: Millstadt Medic</h2>
          <p>Fly over Rocket Park, skate across Black Ice and jump between freight cars. Find all 77 rescue items and face the Goose King on calls 5, 10 and 15.</p>
          <span><Play size={19} aria-hidden /> Play Code Yellow</span>
          <small>Play with touch or a controller. Use arrows to move, Space to jump or double jump, Shift or Z to run and Tab for the call map.</small>
        </div>
      </a>
      <Link href="/games/siren-run" data-snow-own-click="" prefetch={false} aria-label="Play Siren Run"
        className={styles.scene}>
        <Image src="/games/siren-run/cover.webp" width={1672} height={941} alt="Millstadt ambulance M3935 jumping the hills by the water tower"
          sizes="(max-width: 719px) 100vw, 426px" loading="eager" className="h-full w-full object-cover object-right" />
        <div>
          <h2>Siren Run</h2>
          <p>Customize M3935, jump the hills by the water tower and land flips for Stars of Life. Fly farther on Millstadt Moon for 5× rewards.</p>
          <span><Play size={19} aria-hidden /> Play Siren Run</span>
          <small>Use the pedals, arrow keys or a controller. Your garage and route records stay on this device.</small>
        </div>
      </Link>
      <Link href={GAME_PATH} data-snow-own-click="" prefetch={false} aria-label={"Play " + GAME_NAME}
        className={styles.scene}>
        <Poster className={styles.routeArt} />
        <div>
          <h2>{GAME_NAME}</h2>
          <p>Bees are loose in Millstadt. Ride with 3935, watch both sidewalks and spot the neighbors who need help.</p>
          <span><Play size={19} aria-hidden /> Play {GAME_NAME}</span>
          <small>Use touch, mouse, keyboard or controller. Choose Slower ride for more time. Your best stays on this device.</small>
        </div>
      </Link>
      <Link href="/games/stand-clear" data-snow-own-click="" prefetch={false} aria-label={"Play " + titles["stand-clear"]}
        className={styles.scene}>
        <Tiles game="stand-clear" initialWinter={winter} />
        <div>
          <h2>{titles["stand-clear"]}</h2>
          <p>{extra.stand}</p>
          <span><Play size={19} aria-hidden /> Play {titles["stand-clear"]}</span>
          <small>Tap left or right as the snowman hits the ring, or use the arrow keys. Try Expert practice for the fastest runs.</small>
        </div>
      </Link>
      <Link href="/games/scene-safe" data-snow-own-click="" prefetch={false} aria-label={"Play " + titles[game]}
        className={styles.scene}>
        <Tiles game={game} initialWinter={winter} />
        <div>
          <h2>{titles[game]}</h2>
          <p>{extra.scene}</p>
          <span><Play size={19} aria-hidden /> Play {titles[game]}</span>
          <small>Drag to aim and tap to launch, or use the arrow keys and space bar. Your best stays on this device.</small>
        </div>
      </Link>
      <Link data-snow-own-click="" href="/games/medic-munch" aria-label={"Play " + title}
        className="group grid items-center overflow-hidden rounded-3xl border border-neutral-600 bg-black shadow-xl outline-offset-4 transition-colors hover:border-amber-300 focus-visible:outline-amber-300 sm:grid-cols-[44%_1fr]">
        <Image src="/games/medic-munch-icon.png" alt={fullTitle} width={720} height={720} priority unoptimized
          className="mx-auto w-full max-w-[min(33svh,300px)] [image-rendering:pixelated] sm:max-w-none" />
        <div className="flex flex-col items-center px-6 pb-7 pt-1 text-center sm:items-start sm:p-8 sm:text-left lg:p-12">
          <h2 className="sr-only sm:not-sr-only sm:text-4xl sm:font-black sm:text-white">{title}</h2>
          <p className="order-2 mt-5 text-base leading-relaxed text-slate-200 sm:order-none sm:mt-3 sm:text-lg">
            It’s 6:59. The coffee’s hot, the nurse wants report, and you’ve got one minute left on shift. Good luck with that.
          </p>
          <span className="mt-2 sm:mt-5 inline-flex min-h-12 items-center gap-3 rounded-lg bg-amber-300 px-6 py-3 font-extrabold text-slate-950 shadow-[0_4px_0_#b56510] group-hover:bg-amber-200">
            <Play aria-hidden size={19} fill="currentColor" /> Play {title}
          </span>
          <p className="order-3 mt-4 text-sm text-slate-300">Use arrows, WASD, swipes, a controller or a remote. Scores stay on this device.</p>
        </div>
      </Link>
      <Link data-snow-own-click="" href="/games/lead-ii" prefetch={false} aria-label="Play Lead II by Ten Eight"
        className="group mt-6 grid items-center overflow-hidden rounded-3xl border border-neutral-600 bg-black shadow-xl outline-offset-4 transition-colors hover:border-emerald-300 focus-visible:outline-emerald-300 sm:grid-cols-[44%_1fr]">
        <Image src="/lounge/games/lead-ii-pads.png" alt="Lead II by Ten Eight · Millstadt EMS" width={1536} height={1024}
          sizes="(min-width: 1024px) 424px, (min-width: 640px) 44vw, 100vw"
          className="mx-auto w-full bg-black object-contain sm:h-full" />
        <div className="flex flex-col items-center px-6 py-7 text-center sm:items-start sm:p-8 sm:text-left lg:p-12">
          <h2 className="sr-only sm:not-sr-only sm:text-4xl sm:font-black sm:text-white">Lead II <span className="text-base font-semibold text-[#a1c4f9]">by Ten Eight</span></h2>
          <p className="mt-3 text-base leading-relaxed text-slate-200 sm:text-lg">
            Read a rhythm, run a call or take a full shift on the monitor. See how your score stacks up on the public leaderboard.
          </p>
          <span className="mt-5 inline-flex min-h-12 items-center gap-3 rounded-lg bg-emerald-300 px-6 py-3 font-extrabold text-slate-950 shadow-[0_4px_0_#08735d] group-hover:bg-emerald-200">
            <Play aria-hidden size={19} fill="currentColor" /> Play Lead II
          </span>
          <p className="mt-4 text-sm text-slate-300">Adult training simulation only. Draft: awaiting clinical review.</p>
        </div>
      </Link>
      <Link data-snow-own-click="" href="/kids-club" className="mt-8 flex flex-col items-center gap-5 rounded-3xl border border-neutral-600 bg-black p-5 text-center text-white hover:border-amber-300 focus-visible:outline-amber-300 sm:flex-row sm:gap-9 sm:p-8 sm:text-left">
        <Image src="/kids-club/rescue-crew.webp" alt="" width={312} height={208} sizes="(min-width:640px) 240px, 205px" className="w-[205px] sm:w-[240px]" />
        <div>
          <h2 className="text-3xl font-black">Millstadt EMS Kids Club</h2>
          <p className="mt-2 text-lg font-semibold">Play 68 games with Patch. Meet the EMS crew, solve picture puzzles or give ambulance 3935 a new paint job.</p>
          <span className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-xl bg-sky-200 px-5 font-black text-slate-950"><Play size={17} aria-hidden fill="currentColor" /> Visit Kids Club</span>
        </div>
      </Link>
    </div>
  );
}
