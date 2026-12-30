// Text calls travel with the simulation so the couch and LAN HUDs agree.
// The booth uses its own recorded play-by-play and replies, in crew.js.
const scripts = {
  tip: 'Welcome to Code Three Jam!|The court is yours!|Time for tipoff!|Live from the hardwood!|Let’s play two on two!|The lights are up!|Take it to the rim!|Start your engines!|All eyes on center court!|The floor is open!',
  dunk: 'Oh! He brought the thunder!|Clear the runway!|He took the express elevator!|He threw it down!|Sky patrol!|Another flight cleared!|Meet him at the ceiling!|Hang time for days!|Above the lights!|A thunderous finish!',
  three:
    'From the next county!|That’s a deep three!|From way downtown!|Three on the board!|Triple delivered!|From the parking lot!|He rang it up for three!|Long distance!|Three points, no doubt!|He had all the range!',
  block:
    'Airspace closed!|Sent that one back!|Get that outta here!|Nobody upstairs!|He got a hand on it!|Blocked at the top!|A wall at the rim!|He shut the gate!|The lane is closed!|Send it back!',
  basket:
    'Nothing but silk!|Count it!|Soft touch!|Two on the board!|Right through the chute!|Money from there!|Got the bounce!|That drops for two!|Smooth as glass!|Two more!',
  shatter:
    'Somebody call the glass guy!|Oh, there goes the glass!|New backboard, please!|He broke the board!|That’s a glass shower!|Backboard down!|Get the broom!|Glass everywhere!|One board to go!|Did anyone bring a spare?',
  oop: 'Special delivery, upstairs!|What a connection!|Lob and land!|Up for the alley-oop!|Two pilots, one flight!|Passed in midair!|One toss, one slam!|A perfect link!|Catch it at the rim!|Team flight!',
  miss: 'Off the iron!|In and out!|Just missed!|That won’t drop!|No luck there!|So close!|One bounce too many!|Just off target!|He wants that one back!|No basket!',
  fire: 'Three straight! He’s on fire!|Fire on the floor!|Three baskets, one hot hand!|Red hot!|The streak is lit!|Three in a row!|That’s a heat wave!|Blazing through the lane!|He’s heating up the house!|Fire mode!',
  restart:
    'Bring the heat!|Back to the floor!|Ball’s live!|Round we go!|Let’s get moving!|Back in action!|Who takes this one?|New clock, new chance!|Take it away!|Fresh legs!',
  shove:
    'Make way!|A little nudge!|Hold on tight!|Right off balance!|He moved him over!|Bump in the lane!|There’s the shove!|Shoulder to shoulder!|Heavy traffic!|Bumper to bumper!',
  rebound:
    'He owns the boards!|Rebound secured!|Nice board!|He grabbed it!|Second chance!|Off the rim and gathered!|Two hands on the ball!|Above the pack!|Got it off the glass!|He cleans it up!',
  steal:
    'Stolen!|Swiped it!|Picked clean!|A change of hands!|He takes it away!|Quick hands!|Right place, right time!|He pounced on it!|The other way!|Great takeaway!',
  turnover:
    'Time’s up! Switch it!|Out of time!|Shot clock!|The clock got them!|They held it too long!|A second too late!|Clock violation!|No shot in time!|Turn it over!|They beat themselves to the buzzer!',
  break:
    'That’s the horn!|End of the quarter!|Catch your breath!|Back to the bench!|Time for a breather!|Short break!|That wraps the quarter!|Quick reset!|That’s the period!|Round complete!',
  lob: 'Up high!|Here’s the lob!|Look up!|Into the clouds!|Meet it upstairs!|He floats it!|Air mail!|Over the top!|Somebody catch that!|Head for the rim!',
  overtime:
    'We’re going to overtime!|Extra time!|We need another minute!|All tied up!|This isn’t over!|More hoops!|No winner yet!|One more round!|Bonus basketball!|Play on!',
  final:
    'Clock out! That’s the game!|What a victory!|Bring them home!|On your feet!|Put that one in the books!|That’s a winner!|They did it!|Raise the roof!|They brought it home!|Take a bow!',
  comeback:
    'Back in front!|The lead flips!|They took the lead!|What a rally!|From behind to ahead!|Right back on top!|They turned it around!|The comeback lands!|They fought back!|Never count them out!',
  last: 'Ten seconds!|Last ten!|Clock’s winding down!|Down to the wire!|Tick, tick, tick!|Make it count!|Time’s running out!|Now or never!|This is it!|Under ten!',
};
export const lines = Object.fromEntries(Object.entries(scripts).map(([k, v]) => [k, v.split('|')]));
