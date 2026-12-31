// Call cards are local presentation only. They never alter a pitch, a result,
// or the state sent over LAN. Keep the agency names in teams.js.
import { teams } from './teams.js'
import { batting } from './sim.js'
import { calls } from './booth/calls.js'
import { balls, round, standings, tied, distanceFeet } from './derby.js'

const special = calls.slugfest
export const lines = {
  loaded: special.loaded,
  twoOut: special.twoOut,
  gap: special.gap,
  ground: [
    'Ground ball on the infield!',
    'A chopper off the bat!',
    'On the ground, here we go!',
    'Time to get the gloves down!',
    'That one’s bouncing through the dirt!',
    'The infield springs to life!',
    'Grounder! Watch the throw!',
    'Who gets to this one first?',
    'A chance for the infield!',
    'Keep that glove low!',
  ],
  looking: special.looking,
  miss: special.miss,
  turboDouble: special.turboDouble,
  turboTriple: special.turboTriple,
  rbiDouble: special.rbiDouble,
  derbyIntro: special.derbyIntro,
  derbyTurn: [
    'Ten pitches for {bat}!',
    '{bat} is up. Aim for the fence!',
    'The derby continues with {bat}!',
    'Fresh bat, fresh round for {bat}!',
    'The plate belongs to {bat}!',
    'Here comes {bat} for a shot at the lead!',
    'Let’s hear it for {bat}!',
    '{bat} steps into the box!',
    'A clean slate for {bat}!',
    'Time to swing away, {bat}!',
  ],
  derbyMiss: special.derbyMiss,
  derbyTake: [
    'That pitch went by untouched.',
    'One goes by. The bat stays back.',
    'Watched that one all the way in!',
    'The catcher gets a clean look.',
    'No swing on that one.',
    'That ball goes right to the mitt.',
    'A quiet bat on that pitch.',
    'One pitch off the board.',
    'The bat stayed on the shoulder.',
    'That one slipped past the plate.',
  ],
  derbyLast: special.derbyLast,
  moonshot: special.moonshot,
  derbyEnd: special.derbyEnd,
  derbyWin: [
    '{winner} takes the derby!',
    'A derby crown for {winner}!',
    'Give it up for {winner}, the derby champs!',
    'At the top of the board, {winner}!',
    'The trophy goes to {winner}!',
    'A big finish for {winner}!',
    'The last ball is in. {winner} wins!',
    'The fence had no answer for {winner}!',
    '{winner} wins it with the long ball!',
    'That’s the derby! Well done, {winner}!',
  ],
  matchup: [
    '{away} steps in. {home} takes the field!',
    'First pitch coming. {away} at {home}!',
    'The gloves are on. {away} visits {home}!',
    'In Millstadt today, {away} against {home}!',
    '{home} has the ball. {away} has the bats!',
    'Five innings to settle it. {away} at {home}!',
    'Up first, {away}. On the hill, {home}!',
    '{away} brings the lumber to face {home}!',
    'Fresh chalk for {away} and {home}!',
    'Play ball! {home} hosts {away}!',
  ],
  intro: [
    '{bat} is up. Watch that first pitch!',
    'Here come the bats of {bat}!',
    '{bat} gets a fresh three outs.',
    'A clean slate for {bat}.',
    'The next swing belongs to {bat}.',
    '{bat} has the whole park to aim at!',
    'A new inning at the plate for {bat}.',
    '{bat} steps out of the dugout.',
    '{bat} has a bat on every shoulder!',
    'New half, new chance for {bat}!',
  ],
  last: [
    'Two gone. Who keeps this inning alive?',
    'One out left to work with!',
    'One more out would clear the field.',
    'The dugout is up on the rail!',
    'Two away. Time to protect the plate.',
    'Down to one out. Every swing counts!',
    'Two outs and the whole park leans in.',
    'Time for a two-out rally!',
    'The defense needs just one more here.',
    'Who wants to bat with two away?',
  ],
  extra: [
    'Still tied! We get bonus baseball!',
    'Five could not settle it. Keep swinging!',
    'Pull up a chair. We’re going to extras!',
    'We need another column on the scoreboard!',
    'Extra innings in Millstadt!',
    'Nobody wants to put the bats away!',
    'One more trip through the order? Let’s see!',
    'We’re tied. Back to the top of the inning!',
    'Free baseball at Tuffy Mueth Field!',
    'Make room on the scorecard. We play on!',
  ],
  deep: [
    'That one has a tailwind!',
    'Look up! The fence is getting close!',
    'The outfield is running out of grass!',
    'A long ride toward the wall!',
    'The warning track is in play!',
    'That ball wants out of here!',
    'Deep drive! Watch the top of the fence!',
    'Everybody back! That ball is carrying!',
    'From the plate to the far end of the park!',
    'The folks by the fence are on their feet!',
  ],
  pitch: [
    'Here it comes!',
    'Eyes on the seams!',
    'And the delivery!',
    'On the way home!',
    'Watch the plate!',
    'Here’s the pitch!',
    'From the hill!',
    'Into the zone!',
    'Ball on the way!',
    'Heading for the mitt!',
  ],
  strike: [
    'The pitcher wins that round.',
    'Another mark in the strike column!',
    'Right through the zone!',
    'A clean trip across the plate.',
    'That one belongs to the pitcher.',
    'The catcher likes the look of that one.',
    'One for the arm on the hill.',
    'A little daylight between bat and ball!',
    'The glove gets the last word.',
    'A strike on the board!',
  ],
  strikeout: [
    'Three strikes. Back to the bench!',
    'Put a K on the card!',
    'That bat is headed for the rack.',
    'The pitcher gets the punchout!',
    'Hang another K on the fence!',
    'Strike three ends the argument!',
    'One hitter down, one happy catcher!',
    'Take that bat back to the dugout!',
    'No trip to first this time!',
    'Three strikes and a short walk back!',
  ],
  single: [
    'A clean ticket to first.',
    'Safe at first with a base hit!',
    'A little daylight is all it took!',
    'The first-base coach has company.',
    'Hit it where the gloves weren’t!',
    'A single goes in the book.',
    'There’s a runner on first!',
    'They’ll take the single!',
    'Through the defense for one!',
    'One swing buys one bag!',
  ],
  double: [
    'Two bags and a cloud of dust!',
    'A stand-up spot on second!',
    'A two-base delivery!',
    'That swing was worth a pair of bags.',
    'Safe at second with a double!',
    'That puts a runner in scoring position.',
    'Touch first, park it at second!',
    'A double on the line score!',
    'There’s company at second base.',
    'Two bases on one swing!',
  ],
  triple: [
    'Three bags! Those cleats are smoking!',
    'One corner short of the full tour!',
    'A turbo trip to third!',
    'The runner takes three on that one!',
    'Two turns and a stop at third!',
    'Put a triple on the scorecard!',
    'Third base has a new tenant!',
    'A triple! Leave those brakes alone!',
    'A long sprint and a short hop from home!',
    'What a run! Safe at third!',
  ],
  fly: [
    'A quick trip from bat to glove.',
    'The ball comes down for an out.',
    'One fly ball, one clean catch.',
    'A pop-up with a reservation in that mitt.',
    'That one stayed up too long!',
    'A little too much sky on that swing.',
    'The glove is right underneath it.',
    'An easy catch for the defense.',
    'A high arc and a soft landing.',
    'A fly ball goes in the book as an out.',
  ],
  dive: [
    'A full stretch and a fistful of leather!',
    'That glove was the last thing in the way!',
    'A diving catch! Save that replay!',
    'Grass on the jersey, ball in the mitt!',
    'That ball was a blade of grass from a hit!',
    'A little flight time for the defense!',
    'Off the ground and into the highlights!',
    'What a dive! The runner turns back.',
    'The glove beat the grass by an inch!',
    'A flying catch at Tuffy Mueth!',
  ],
  robbed: [
    'The glove takes a homer off the board!',
    'A catch at the fence! Bring it back!',
    'They’ll need a taller wall next time!',
    'A home run for half a second!',
    'That glove just reached the cheap seats!',
    'The outfield puts a lid on this park!',
    'A leap at the fence saves the run!',
    'That ball had one foot out the door!',
    'The wall gets an assist on that catch!',
    'A souvenir turns into an out!',
  ],
  homer: [
    'Over the wall and into the afternoon!',
    'That ball just left Millstadt!',
    'All four bases on a single swing!',
    'Take the long way home!',
    'Clear the plate for a victory lap!',
    'That one needs a return address!',
    'A souvenir with some serious mileage!',
    'The fence was a little short for that one!',
    'Touch them all! It’s out of the park!',
    'One bounce? Try the next block!',
  ],
  slam: [
    'Four runs on one ticket!',
    'A grand slam clears every bag!',
    'Three runners waited. One swing delivered!',
    'All four come home together!',
    'A full house and a grand exit!',
    'The bases are empty. The board is busy!',
    'Four across the plate on one blast!',
    'A grand slam! Count them all the way home!',
    'One big swing, four big runs!',
    'That ball took the whole lineup with it!',
  ],
  run: [
    'A runner comes home!',
    'Put it on the board!',
    'There’s a new number on the scoreboard!',
    'That hit pays off at the plate!',
    'The third-base coach waves them through!',
    'A trip across home plate!',
    'The bats put up a run!',
    'That’s a hit with a payoff!',
    'The runner beats the play home!',
    'Across the dish and into the book!',
  ],
  tied: [
    'That hit ties the game!',
    'Even again at Tuffy Mueth!',
    'The lead is gone. We’re level!',
    'All square on the scoreboard!',
    'The tying run comes home!',
    'Catch your breath. We’re tied!',
    'Right back to even!',
    'Nothing between these clubs now!',
    'That swing puts us level!',
    'A fresh start with the score tied!',
  ],
  comeback: [
    'From behind to out in front!',
    'One swing flips the lead!',
    'That’s a lead change in Millstadt!',
    'The comeback goes all the way!',
    'The tables turn at home plate!',
    'Down a moment ago. Ahead right now!',
    'That rally just took the lead!',
    'The lead has changed dugouts!',
    'They’ve chased down the lead and passed it!',
    'A new leader after that hit!',
  ],
  hotBat: [
    'Three straight hits! The bats are hot!',
    'That’s three hits running. Watch this lineup!',
    'Three in a row! That sweet spot just grew!',
    'The bats catch fire on hit number three!',
    'Three straight knocks light up the dugout!',
    'A hot streak at the plate. Three straight!',
    'Three hits, no outs between them!',
    'That’s a three-hit spark for this offense!',
    'Three straight hits open the timing window!',
    'Three clean hits. Here comes the heat!',
  ],
  hotArm: [
    'Three straight Ks! Here comes the heat!',
    'Three punchouts in a row. Buckle up!',
    'That third K puts more zip on the ball!',
    'Three down on strikes. This arm is hot!',
    'Three straight strikeouts light up the hill!',
    'That’s a three-K streak. Watch the speed!',
    'Three swings of the pen. Three Ks!',
    'The pitcher catches fire on strikeout three!',
    'A hat trick of strikeouts. Throw the heat!',
    'Three straight Ks turn up the velocity!',
  ],
  win: [
    '{winner} takes it at Tuffy Mueth!',
    'That’s the ballgame! {winner} wins!',
    'Celebrate in the dugout, {winner}!',
    'A Millstadt victory for {winner}!',
    'Put a win in the books for {winner}!',
    'The last out belongs to {winner}!',
    '{winner} seals the win!',
    'The gloves come off. {winner} takes it!',
    '{winner} gets the final cheer!',
    'A full day at the park. {winner} wins!',
  ],
  walkoff: [
    'Walk it off! {home} wins!',
    'That’s the winning run for {home}!',
    'No more outs needed. {home} takes it!',
    'A walk-off finish for {home}!',
    '{home} ends it at the plate!',
    'The home crowd gets the last word!',
    '{home} puts the winning run across!',
    'Make way at home plate! This game is over!',
    'The dugout empties. {home} wins!',
    'One last swing wins it for {home}!',
  ],
  mercy: [
    'Ten clear! {winner} closes it out.',
    'That’s the run rule. {winner} wins!',
    'A double-digit win for {winner}!',
    'The bats of {winner} call it early!',
    '{winner} wraps it up on the run rule!',
    'No more innings needed. {winner} takes it!',
    'That’s a big win for {winner}!',
    'The run limit settles it for {winner}!',
    'An early finish at Tuffy Mueth. {winner} wins!',
    '{winner} wins by the ten-run rule!',
  ],
}

// Empty each deck before reshuffling, including across rematches. Avoid a
// repeat at the boundary even with a constant or deterministic random source.
export function callDeck(random = Math.random) {
  const decks = new Map()
  return (event, state) => {
    if (event === 'fieldOut' || (state.phase === 'result' && state.play?.type === 'ground')) return state.lineText
    let deck = decks.get(event)
    if (!deck) {
      deck = { remaining: [] }
      decks.set(event, deck)
    }
    if (!deck.remaining.length) {
      deck.remaining = lines[event].slice()
      for (let i = deck.remaining.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1))
        const item = deck.remaining[i]
        deck.remaining[i] = deck.remaining[j]
        deck.remaining[j] = item
      }
      if (deck.remaining[deck.remaining.length - 1] === deck.last) deck.remaining.unshift(deck.remaining.pop())
    }
    const [away, home] = state.config.teams.map(i => teams[i].name)
    const names = { away, home, bat: batting(state) ? home : away, winner: state.derby ? teams[standings(state.derby)[0].team].name : state.score[0] > state.score[1] ? away : home }
    deck.last = deck.remaining.pop()
    return deck.last.replace(/\{(bat|away|home|winner)\}/g, (_, key) => names[key])
  }
}

// One call per phase, including LAN snapshots. Compute a lead change from
// the public runner mask so a dropped frame cannot invent a comeback.
function runsOnHit(play) {
  let crossed = (((play.from << 1) | 1) << (play.earned - 1)) >> 3
  let runs = 0
  while (crossed) {
    runs += crossed & 1
    crossed >>= 1
  }
  return runs
}

// Interpret only the public simulation, after it changes phase. Never call a
// pitch type or a possible outcome before the fielders have had their chance.
export function playCall(s, previous) {
  const p=s.play, a=s.half%2, d=1-a
  if(s.derby){
    if(s.phase==='end'){
      const [top,next]=standings(s.derby)
      return !next||tied(top,next)?'derbyEnd':'win'
    }
    if(s.phase==='set'&&round(s).shots.length===balls-1)return 'derbyLast'
    if(s.phase==='flight'&&p.distance>90)return 'drive'
    if(s.phase!=='result')return ''
    if(!p)return s.swing==null?'derbyTake':'miss'
    if(p.type!=='blast')return 'derbyMiss'
    if(s.hot[0]===3)return 'batFire'
    return distanceFeet(p.distance)>450?'moonshot':'homer'
  }
  if(s.phase==='end') return 'win'
  if(s.phase==='change' && s.half>=10 && !a) return 'overtime'
  if(s.phase==='set' && !s.strikes){
    if(s.bases===7) return 'loaded'
    if(s.half>=9 && a && s.outs===2) return 'late'
  }
  if(s.phase==='windup' && s.outs===2 && s.strikes===2) return 'twoOut'
  if(s.phase==='flight'){
    if(p.type==='blast'||p.type==='wall')return 'drive'
    if(p.type==='gap')return 'gap'
    if(p.type==='ground')return 'ground'
  }
  if(s.phase!=='result')return ''
  if(s.call==='Strikeout')return s.heatK[d]===3?'armFire':'strikeout'
  if(s.strikes)return s.pitchCount%3===0?'strike':s.swing==null?'looking':'miss'
  if(!p)return ''
  // A runner can be tagged stretching a hit. The live play ends with an
  // out even when the batter has already earned a base or driven in a run.
  if(p.fieldOut)return 'fieldOut'
  if(p.caught)return p.type==='pop'?'flyOut':p.type
  const scored=s.score[a]>previous[a]
  if(scored && a && s.half>=9 && s.score[a]>s.score[d])return 'walkoff'
  if(p.earned===4 && p.from===7)return 'grandSlam'
  if(s.hot[a]===3)return 'batFire'
  if(scored && previous[a]<s.score[d] && s.score[a]>=s.score[d])return 'comeback'
  if(p.earned===4)return 'homer'
  if(scored && p.earned===2)return 'rbiDouble'
  if(scored)return 'score'
  return p.turbo ? p.earned===3?'turboTriple':'turboDouble' : p.earned===2?'double':'single'
}

// Map one completed simulation change to one crowd/voice reaction. A replay
// never dispatches a second call, even after the LAN client skips a frame.
const mapped = {
  loaded: ['loaded', 'drive'], twoOut: ['twoOut', 'last'], late: ['last', 'last'],
  drive: ['deep', 'drive'], gap: ['gap', 'drive'], overtime: ['extra', 'overtime'],
  ground: ['ground', 'drive'], fieldOut: ['fieldOut', 'block'],
  strike: ['strike', 'miss'], looking: ['looking', 'miss'], miss: ['miss', 'miss'],
  strikeout: ['strikeout', 'block'], armFire: ['hotArm', 'fire'],
  wall: ['robbed', 'save'], dive: ['dive', 'save'], flyOut: ['fly', 'block'],
  batFire: ['hotBat', 'fire'], grandSlam: ['slam', 'score'], homer: ['homer', 'score'],
  walkoff: ['walkoff', 'score'], comeback: ['comeback', 'comeback'], score: ['run', 'score'],
  rbiDouble: ['rbiDouble', 'score'], single: ['single', 'hit'], double: ['double', 'hit'],
  turboDouble: ['turboDouble', 'hit'], turboTriple: ['turboTriple', 'hit'],
  derbyLast: ['derbyLast', 'last'], derbyTake: ['derbyTake', 'boo'], derbyMiss: ['derbyMiss', 'miss'], moonshot: ['moonshot', 'score'],
}

export function eventFor(s) {
  const a = batting(s), call = (event, cue, side = a) => ({ event, cue, away: !s.derby && side === 0 })
  if (s.phase === 'end') {
    if (s.derby) return call(playCall(s) === 'win' ? 'derbyWin' : 'derbyEnd', 'win')
    const event = s.reason === 'Walk-off' ? 'walkoff' : s.reason === 'Mercy rule' ? 'mercy' : 'win'
    return call(event, 'win', s.score[0] > s.score[1] ? 0 : 1)
  }
  if (s.derby && s.phase === 'change') return s.derby.index ? call('derbyTurn', 'break') : call('derbyIntro', 'intro')
  if (s.serial === 0 && s.pitchCount === 0) return call('matchup', 'matchup')
  if (s.phase === 'pitch') return call('pitch', 'drive', 1 - a)
  const previous = [...s.score]
  if (s.phase === 'result' && !s.derby && s.play?.earned) previous[a] -= runsOnHit(s.play)
  const key = playCall(s, previous)
  if (!key && s.phase === 'change') return call('intro', 'break')
  if (!key && !s.derby && s.phase === 'set' && s.half >= 8 && s.outs === 2 && !s.strikes) return call('last', 'last')
  if (!key) return null
  if (key === 'comeback' && s.score[0] === s.score[1]) return call('tied', 'score')
  const [event, cue] = mapped[key]
  return call(event, cue, ['wall','dive','flyOut','fieldOut','armFire','strikeout'].includes(key) ? 1 - a : a)
}

export function atmosphere(s) {
  if (s.derby) {
    const current = round(s), leader = standings(s.derby)[0]
    const late = s.phase === 'end' ? 1 : Math.min(1, current.shots.length / (balls - 1))
    const closeness = s.derby.index ? Math.max(0, 1 - (leader.hr - current.hr) / 4) : .55
    const action = s.phase === 'flight' ? 1 : s.phase === 'pitch' ? .62 : s.hot[0] >= 2 ? .58 : .2
    return { closeness, late, action }
  }
  const closeness = Math.max(0, 1 - Math.abs(s.score[0] - s.score[1]) / 6)
  const late = s.phase === 'end' || (s.half >= 9 && s.outs >= 2) ? 1 : Math.min(.96, (s.half + s.outs / 3) / 10)
  const pressure = (s.bases === 7 ? .24 : s.bases ? .12 : 0) + (s.strikes === 2 ? .13 : 0)
  let action = .08 + pressure
  if (s.phase === 'windup') action += .1
  if (s.phase === 'pitch') action += .3
  if (s.phase === 'flight') action = s.play.n === 4 ? 1 : .74
  if (s.phase === 'run') action = s.play.turbo ? .94 : .72
  if (s.phase === 'replay') action = .55
  if (s.phase === 'result') action = s.highlight ? .75 : .28
  return { closeness, late, action }
}
