// Each call describes a play that the simulation can actually report. Team names
// are read from the active roster in the local browser, never sent over the LAN.
export const calls = {
  intro: [
    'Make some noise for {team}!', 'Here comes {team}!', '{team} takes the ice!',
    'Give it up for {team}!', 'Fresh out of the tunnel, {team}!', 'Eyes on {team}!',
    'Get on your feet for {team}!', 'Look who’s lacing up! {team}!',
    'Taking the opening shift, {team}!', 'Right on the red line, {team}!'
  ],
  matchup: [
    '{home} hosts {away}!', '{away} visits {home}!', '{home} and {away} face off!',
    '{home} versus {away}! Let’s skate!', '{away} is in town to play {home}!',
    '{home} takes on {away}!', 'Tonight on the ice, {home} and {away}!',
    'At center ice, {away} meets {home}!', '{home} welcomes {away} to the rink!',
    'Ready at the dot! {home} against {away}!'
  ],
  drop: [
    'Puck’s down! Go get it!', 'First stick there takes it!', 'Race you to the puck!',
    'Dig in at the dot!', 'Here come the blades!', 'Somebody win that draw!',
    'Touch ice and fly!', 'Grab it and go!', 'Puck’s loose at center!', 'Win the draw and hit the gas!'
  ],
  pass: [
    'Sends it across!', 'Looking for a stick!', 'Feeds a teammate!', 'Moves the puck!',
    'Here comes the feed!', 'Slips a pass through!', 'A little give and go?',
    'Who’s got the other end?', 'Dishes it off!', 'Somebody get a blade on that!'
  ],
  shot: [
    'Lets it rip!', 'That puck’s got wings!', 'Takes a crack at it!', 'Here comes a rocket!',
    'Gloves up, goalie!', 'Fires for the cage!', 'Look out in the crease!',
    'Shot on the way!', 'Now that’s a release!', 'That one’s got pace!'
  ],
  one: [
    'One touch! What a blast!', 'A one-timer off the feed!', 'No settling that puck!',
    'Straight off the pass!', 'Catch it? Just hammer it!', 'One swing off the dish!',
    'A first-class one-timer!', 'That pass came back smoking!', 'One touch at full speed!',
    'Pass meets blade! Look out!'
  ],
  goal: [
    '{team} lights the lamp!', 'That net just snapped back!', 'Goal! Wake up the bleachers!',
    'In the cage for {team}!', 'That one’s all twine!', 'Give the goal judge a workout!',
    'Lamp’s on! Count it!', 'Goal! The red light’s dancing!', 'It’s in! Let that horn loose!',
    'Put one up for {team}!', 'The puck’s home! The place is jumping!', 'Right across the line!'
  ],
  fire: [
    'Three in a row! The ice is steaming!', '{team} is on fire!', 'Three straight! Check the thermostat!',
    'That’s three unanswered! Here comes the heat!', 'Three red lights and a trail of smoke!',
    'Get the ice crew! This team’s melting it!', 'Three straight for {team}!',
    'Hot sticks! Three in a row!', 'Somebody turn the freezer up!', 'Three straight! Even the posts are hot!'
  ],
  rally: [
    'One goal back! Keep pushing!', '{team} cuts the lead to one!', 'A one-goal game again!',
    'That goal puts them within one!', 'They’re closing in! One more to tie!',
    'There’s the spark for {team}!', 'Right back on their heels!', 'One behind and gaining!',
    'Hear that? The rally’s on!', 'Just one goal between them!'
  ],
  comeback: [
    'All square! Here comes {team}!', 'Tie game! Listen to this place!', 'We’re level again!',
    'That lead just disappeared!', '{team} pulls even!', 'Back on level ice!',
    'Count it! The game’s tied!', 'Two sides, same score!', 'There goes the lead!',
    'Right back in it! All tied up!'
  ],
  save: [
    'The goalie takes it away!', 'No room in that net!', 'Somebody thank that goalie!',
    'What a stop for {team}!', 'Big save in the crease!', 'The net stays quiet!',
    'That’s a beauty of a save!', 'The goalie read it all the way!', 'Hands off that red light!',
    'A whole lot of goalie in the way!'
  ],
  block: [
    'A skater steps in front!', 'That shot hit traffic!', 'Blocked before the crease!',
    'The defense snuffs it out!', 'A body in the shooting lane!', 'That puck hit a roadblock!',
    'Brave block for {team}!', 'Closed the lane on that shot!', 'Help for the goalie!',
    'Got in the way and kept the puck!'
  ],
  steal: [
    'Reads the pass and takes it!', 'Picked off by {team}!', 'That pass changed sweaters!',
    'A stick in the passing lane!', 'Going the other way!', 'Stolen! Turn those skates around!',
    'The defense takes the delivery!', 'Intercepted clean!', 'The wrong team got that one!',
    'Good eyes, quick stick!'
  ],
  miss: [
    'Off the boards!', 'That one rattles the wall!', 'No lamp this time!',
    'Missed the cage!', 'The boards kick it back!', 'Wide! Chase it down!',
    'That shot stayed out!', 'Missed the net! Stay with it!', 'The wall gets that one!',
    'A little too much angle!'
  ],
  deke: [
    'Quick cut!', 'That’s some edge work!', 'A little side step on steel!', 'That change of direction!',
    'Check out the footwork!', 'Sharp turn on a dime!', 'Now that’s a move!',
    'A little shimmy on the ice!', 'Cuts across in a hurry!', 'That’s a quick pair of blades!'
  ],
  hit: [
    'That’s a shoulder check!', 'They meet shoulder to shoulder!', 'Big contact for {team}!',
    'The whole bench felt that!', 'A little more room on the ice!', 'What a collision!',
    'Down goes the other sweater!', 'That hit shook the rafters!', 'Listen to that shoulder check!',
    'The rink just moved six inches!'
  ],
  glass: [
    'Glass down! Who’s got a broom?', 'That window’s gone!', 'Front row just got closer!',
    'There goes the glass!', 'Somebody call the glass crew!', 'They took out a whole pane!',
    'A thousand pieces on the ice!', 'That window had a short season!',
    'Free air conditioning for the first row!', 'One hit, one less window!'
  ],
  fight: [
    'Gloves up! Start tapping!', 'Here we go! Mash that shoot button!', 'A scrap on skates!',
    'Tap to win this one!', 'Two sweaters and four fists!', 'A little trouble on the ice!',
    'The gloves are off! Get tapping!', 'It’s a showdown! Tap fast!', 'Both benches are on their feet!',
    'Forget the puck for a second!'
  ],
  drive: [
    'A lane to the net!', 'Coming in with speed!', 'One skater bearing down!',
    'Watch the rush!', 'Here comes {team}!', 'Breaking into open ice!',
    'Goalie, get ready!', 'A straight run at the crease!', 'Foot on the gas!',
    'The defense is chasing!'
  ],
  break: [
    'That’s the horn!', 'End of the period!', 'Take a breath, hockey fans!',
    'A quick break for the benches!', 'Time to scrape the ice!', 'Catch your breath! More hockey coming!',
    'That period’s in the books!', 'Blades up for the break!', 'Fresh ice coming right up!',
    'That’ll do it for this period!'
  ],
  overtime: [
    'Overtime! Next goal takes it!', 'Sudden death! One lamp wins!', 'Extra hockey! Make it count!',
    'One goal left in this game!', 'We’re going to overtime!', 'Still tied! Next one wins!',
    'Extra ice! One puck decides it!', 'First goal sends everybody home!',
    'Overtime! One shot could do it!', 'Here comes sudden death!'
  ],
  last: [
    'Ten seconds in regulation!', 'Watch that clock!', 'Time for one last rush!',
    'Seconds left! Move it!', 'Regulation’s almost gone!', 'Final seconds on the ice!',
    'Listen for that horn!', 'Race that last horn!', 'Down to the final seconds!',
    'Just a handful of ticks left!'
  ],
  win: [
    '{team} wins it!', 'That’s the game! Take a bow, {team}!', '{team} owns the rink!',
    'Give it up for the winners, {team}!', 'Game over! {team} takes it!',
    'A victory lap for {team}!', '{team} gets the last word!', 'Final score favors {team}!',
    'Stick taps for {team}!', 'Tonight belongs to {team}!'
  ]
};

// Empty each shuffled deck before refilling it. Never let the last call of
// one deck become the first of the next, including over a rematch.
export function linePicker(random = Math.random) {
  const decks = new Map();
  return (event, teams, side = 0) => {
    const lines = calls[event];
    if (!lines) return '';
    let deck = decks.get(event);
    if (!deck?.remaining.length) {
      const remaining = lines.slice();
      for (let i = remaining.length - 1; i > 0; --i) {
        const j = Math.floor(random() * (i + 1));
        [remaining[i], remaining[j]] = [remaining[j], remaining[i]];
      }
      const end = remaining.length - 1;
      if (remaining[end] === deck?.last) [remaining[0], remaining[end]] = [remaining[end], remaining[0]];
      deck = { remaining };
      decks.set(event, deck);
    }
    deck.last = deck.remaining.pop();
    const names = {home: teams[0].name, away: teams[1].name, team: teams[side]?.name};
    return deck.last.replace(/\{(home|away|team)\}/g, (_, key) => names[key]);
  };
}
