// Each entry is one caption and one isolated recording. Keep delivery directions
// out of the text. Read setup calls conversationally, lift on the drive, and
// project the result. A shot, pass, lob, or drive never predicts the outcome.
// Replace the matchup slots with the two selected agency names. For a win,
// {team} is the winning agency. Resolve names against the current game's roster.
const ice = {
  intro: [
    'Welcome to Code Three Ice!', 'Three on three. Fresh ice. Let’s go!',
    'Welcome to the rink, Millstadt!', 'Skates laced? Let’s hear it!',
    'It’s hockey time in Millstadt!', 'The ice is ready. Are you?',
    'Two nets, one puck. Let’s play!', 'The whole rink is on its feet!',
    'Get those sticks down. It’s game time!', 'Make some noise for Code Three Ice!',
  ],
  matchup: [
    '{away} at {home}. Let’s skate!', '{home} and {away} take the ice!',
    'On the ice, {away} and {home}!', '{home} face off with {away}!',
    'It’s {away} against {home} at the rink!', '{home} host {away}. Puck drop coming!',
    '{away} and {home} meet at center ice!', 'Get loud for {home} and {away}!',
    'Tonight’s hockey matchup, {away} versus {home}!', '{home}, {away}. Time to drop the puck!',
  ],
  drop: [
    'Puck’s down!', 'Here we go on the ice!', 'Drop it and skate!',
    'We’re live at center ice!', 'Sticks clash!', 'Faceoff! Who wants it?',
    'And the puck is loose!', 'Off the dot!', 'Chase that puck!', 'The race is on!',
  ],
  drive: [
    'Here comes the rush!', 'Flying up the ice!', 'Room to skate!',
    'Closing in on the net!', 'Look at those wheels!', 'Full speed ahead!',
    'Here they come again!', 'The goalie squares up!', 'Bearing down on goal!',
    'This could get loud!',
  ],
  shot: [
    'Shot!', 'Fires!', 'Lets it fly!', 'Rips it!', 'On the way!',
    'A drive!', 'Sends it!', 'Here’s a shot!', 'Winds up!', 'Launches!',
  ],
  pass: [
    'Slides it across!', 'Moves the puck!', 'Feeds it!', 'Here’s the pass!',
    'Sends it over!', 'Puck on the move!', 'Plays it across!', 'Dishes it!',
    'Looking for help!', 'Quick feed!',
  ],
  one: [
    'One-timer!', 'Right off the pass!', 'No windup!',
    'Catch and fire!', 'One touch!', 'First time!', 'No hesitation!',
    'What a release!', 'Straight off the feed!', 'Loads it and fires!',
  ],
  deke: [
    'Quick deke!', 'Fancy hands!', 'A little shake!', 'Slips sideways!',
    'Changing lanes!', 'Watch the stick!', 'There’s the move!',
    'That’s a sharp cut!', 'Look at the footwork!', 'Blink and miss it!',
  ],
  goal: [
    'Gooooal!', 'It’s in! Light it up!', 'Right to the back of the net!',
    'Sound the horn! They score!', 'That puck found a home!',
    'Past the goalie! Goal!', 'The twine is dancing!',
    'Oh, what a goal!', 'In the cage! Listen to this place!',
    'That’s one for the scoreboard!',
  ],
  save: [
    'Saved!', 'What a stop!', 'No way through!', 'The goalie’s got it covered!',
    'Denied by the keeper!', 'That net’s under lock and key!',
    'How did that stay out?', 'Big save in the crease!', 'Goalie says no!',
    'The crowd thought that was in!',
  ],
  hit: [
    'Big check!', 'Shoulder to shoulder!', 'Feel that one in the stands!',
    'That’s a solid check!', 'Oh, the ice just shook!', 'Here comes the contact!',
    'Bump and run!', 'A little rink thunder!', 'They meet in a hurry!',
    'That check had an echo!',
  ],
  glass: [
    'There goes the glass!', 'The window just gave out!', 'A new view for the front row!',
    'Clean through the glass!', 'Somebody call the rink crew!',
    'That pane’s heading for the bench!', 'Open air hockey!',
    'The glass came down like confetti!', 'That’s one way to air out the rink!',
    'One less window to clean!',
  ],
  fight: [
    'A challenge on the ice!', 'The crowd’s picking sides!', 'Here’s a showdown!',
    'Quick hands now!', 'Tap to take it!', 'Who’s quicker on the buttons?',
    'Make those taps count!', 'A little one on one!', 'Let’s settle this on the buttons!',
    'A test of quick hands!',
  ],
  steal: [
    'Puck stolen!', 'They pick that pocket!', 'Possession swings!',
    'The puck goes the other way!', 'Clean takeaway!', 'What a steal on the ice!',
    'Stripped off the stick!', 'They snatch the puck!', 'Read it and took it!',
    'New team on the rush!',
  ],
  miss: [
    'Missed the net!', 'Just off target!', 'That one stays out!',
    'No goal on the shot!', 'The net survives!', 'Oh, so close to the twine!',
    'Nothing on the board!', 'Missed the cage!', 'That shot won’t count!',
    'The goalie can breathe again!',
  ],
  fire: [
    'Goal! They’re on fire!', 'Three straight goals! This ice is melting!',
    'In again! They’re on fire!', 'Three in a row! Look at that streak!',
    'Goal! That line is red hot!', 'The net’s smoking! Three straight!',
    'That’s three! Who brought the heat?', 'Goal! Turn up the chillers!',
    'On fire! They can’t stop scoring!', 'Three unanswered! What a run on the ice!',
  ],
  comeback: [
    'Goal! They’re back in it!', 'Here comes the rally on ice!',
    'That goal changes everything!', 'The comeback is on!', 'There’s life on that bench!',
    'Back they come with a goal!', 'That net just sparked a rally!',
    'Don’t count those skaters out!', 'Listen to that bench come alive!',
    'Oh, this rink just woke up!',
  ],
  late: [
    'Final seconds on the ice!', 'Watch that clock!', 'Time for one more rush?',
    'The horn’s coming!', 'Every stride counts!', 'Hardly a tick left!',
    'Get that puck moving!', 'Who’s got one last shot?', 'Race the horn!',
    'No time to coast!',
  ],
  buzzer: [
    'There’s the rink horn!', 'That’s the period!', 'Time’s up on the ice!',
    'Back to the benches!', 'And the horn sounds!', 'Skates up! Period over!',
    'That’ll stop the clock!', 'End of the period!', 'Time for a line change!',
    'The horn ends it there!',
  ],
  overtime: [
    'Tied up! Next goal wins!', 'Sudden death on the ice!', 'Overtime! One goal decides it!',
    'Bonus hockey! Who gets the winner?', 'Three periods couldn’t split them!',
    'New sheet of ice, one goal to win!', 'We’re tied! Keep those skates on!',
    'One more goal and it’s over!', 'This one needs overtime!',
    'No room for mistakes. Sudden death!',
  ],
  win: [
    '{team} win it on the ice!', 'The rink belongs to {team}!',
    'Final! Give it up for {team}!', '{team} skate away with the win!',
    'Sticks up for {team}!', 'The victory lap goes to {team}!',
    '{team} take this one on the ice!', 'Listen to that roar for {team}!',
    'The puck stops here. {team} win!', 'What a game from {team}!',
  ],
}

const blitz = {
  intro: [
    'Welcome to Code Three Blitz!', 'Seven on seven. Bring the noise!',
    'It’s football time in Millstadt!', 'Ready for some gridiron magic?',
    'Four downs. Thirty yards. Let’s roll!', 'The field is set for Code Three Blitz!',
    'Pads on! Let’s play football!', 'Welcome to the gridiron!',
    'Helmets ready? Here comes the first snap!', 'Let’s get this stadium rocking!',
  ],
  matchup: [
    '{away} visit {home}. Let’s play football!', 'On the gridiron, {home} and {away}!',
    'It’s {home} versus {away} in Code Three Blitz!', '{away} take on {home}!',
    '{home} and {away} are ready for the snap!', '{away} meet {home} at midfield!',
    'The field is set. {away} against {home}!', 'Suit up for {home} and {away}!',
    'Today’s football matchup, {away} at {home}!', 'Two huddles. {home} and {away}!',
  ],
  drive: [
    'There’s a lane!', 'Breaking into the open!', 'Running room!',
    'Listen to those footsteps!', 'Here comes the burst!', 'A little daylight!',
    'The chase is on!', 'Look at that acceleration!', 'The defense is scrambling!',
    'Can anybody catch up?',
  ],
  catch: [
    'Pass complete!', 'Hauls it in!', 'Got it!', 'What a grab!',
    'Right in the hands!', 'Caught it clean!', 'There’s the connection!',
    'Reels it in!', 'Catch made!', 'That pass found its mark!',
  ],
  receiverFire: [
    'Two straight catches! On fire!', 'Same target, same result! Red hot!',
    'That receiver’s on fire!', 'Back to back grabs! Look out!',
    'Caught again! Hands of fire!', 'Twice in a row! That’s chemistry!',
    'Another catch! Somebody cool those gloves!', 'That connection is blazing!',
    'Two in a row! Keep feeding those hands!', 'On fire! Go right back to that receiver!',
  ],
  sackFire: [
    'Back to back sacks! On fire!', 'Another sack! That defense is blazing!',
    'Two sacks in a row! Sound the alarm!', 'The pass rush is on fire!',
    'Sacked again! The pocket’s too hot!', 'Two straight! That rush is relentless!',
    'The rush gets home again!', 'Another sack! The line is red hot!',
    'The quarterback’s down again! On fire!', 'Two quick sacks! The defense takes over this crowd!',
  ],
  spin: [
    'What a spin!', 'Turns on a dime!', 'A full twirl!', 'Look at that spin move!',
    'Around we go!', 'Spin and go!', 'That’s some fancy footwork!',
    'A little twist!', 'Now that’s a turn!', 'A whirl on the turf!',
  ],
  hurdle: [
    'Up and over!', 'Airborne!', 'What a leap!', 'Hurdle time!',
    'Cleats off the ground!', 'That’s some hang time!', 'Spring-loaded shoes!',
    'Look at those hops!', 'Leaving the turf!', 'Going upstairs!',
  ],
  touchdown: [
    'Touchdown! Put up seven!', 'Across the line! Touchdown!',
    'All the way home! Seven points!', 'End zone! Let me hear you!',
    'That’s a touchdown!', 'Seven more on the board!', 'Touchdown! This place is shaking!',
    'In for the score! Seven!', 'They found the end zone!', 'Touchdown! Cue the celebration!',
  ],
  safety: [
    'Safety! Two for the defense!', 'Two points the hard way!',
    'Caught in the end zone! Safety!', 'The defense puts up two!',
    'That’s a safety!', 'No escape! Two points!', 'Two on the board for the defense!',
    'Backed up too far! Safety!', 'The defense scores! Give ’em two!',
    'Safety! Listen to that sideline!',
  ],
  first: [
    'First down!', 'Move those chains!', 'Past the marker! First down!',
    'A fresh set of downs!', 'They needed the line and got it!',
    'That drive stays alive!', 'Start the count over!', 'Enough for a first!',
    'Chalk up a first down!', 'Reset the sticks!',
  ],
  pick: [
    'Picked off!', 'Interception!', 'The defense steals one!',
    'Wrong jersey! What a pick!', 'Reads the throw and takes it!',
    'That pass changed sides!', 'Taken away in the air!', 'Oh, the defense caught it!',
    'Jumped the route! Interception!', 'A pick! Flip the field!',
  ],
  turnover: [
    'Stopped on fourth down!', 'Turnover on downs!', 'The drive ends right there!',
    'Fourth down belongs to the defense!', 'The defense holds! Switch sides!',
    'Four tries and no more!', 'That fourth down stand was huge!',
    'Out of downs! Other way!', 'They needed a first. Denied!',
    'The defense gets the ball back!',
  ],
  sack: [
    'Sack!', 'The rush gets home!', 'Quarterback down!', 'The pocket collapses!',
    'Sacked behind the line!', 'That’s a big loss in the backfield!',
    'Nowhere to throw! Sack!', 'The rush beats the throw!', 'Down goes the passer!',
    'They get to the quarterback!',
  ],
  incomplete: [
    'Incomplete!', 'That throw hits the turf!', 'No catch there!', 'Off the mark!',
    'Nobody home!', 'The pass falls incomplete!', 'That one got away!',
    'No connection!', 'That throw won’t stick!', 'Empty hands on that pass!',
  ],
  out: [
    'Out of bounds!', 'Steps out!', 'That’s the sideline!', 'Just over the chalk!',
    'Out along the boundary!', 'The run ends out of bounds!', 'One step too wide!',
    'Whistle at the sideline!', 'Mark it where they stepped out!', 'Out on the edge!',
  ],
  hit: [
    'Big hit!', 'Oh, what a collision!', 'You could hear those pads up here!',
    'Thump! Down on the turf!', 'That tackle shook the stands!',
    'A wall of jerseys!', 'What a stop in traffic!', 'That’s a heavyweight tackle!',
    'The pads just popped!', 'What a finish to that play!',
  ],
  tackle: [
    'Wrapped up!', 'Down right there!', 'That’s the stop!', 'Mark it there!',
    'Tackled on the play!', 'The runner’s down!', 'No more room!',
    'Pulled down!', 'Wrestled to the turf!', 'There’s the whistle!',
  ],
  gain: [
    'Big chunk of yardage!', 'That moves the ball!', 'A long pickup!',
    'Closing in on a first!', 'Look at that gain!', 'A big bite out of thirty!',
    'Eating up the turf!', 'They’re getting closer!', 'That’s a lot of green!',
    'A big play downfield!',
  ],
  comeback: [
    'That score puts them right back in it!', 'Don’t look now. Here they come!',
    'This drive just changed the game!', 'The rally rolls on!',
    'That sideline has a pulse!', 'Nobody’s packing up yet!',
    'You can feel the momentum shift!', 'That’s how you start a comeback!',
    'This football game just got interesting!', 'They’re making a game of it!',
  ],
  late: [
    'Last seconds on the clock!', 'Time’s running out!', 'This could be the last snap!',
    'Clock’s ticking! Make it count!', 'Who gets the last play?',
    'No time left to waste!', 'Every yard matters now!', 'Hurry to the line!',
    'The clock is chasing them!', 'One last push!',
  ],
  // Blitz currently ends after four quarters, including ties. Do not use this
  // bank unless a real overtime period starts in a future ruleset.
  overtime: [
    'Football in overtime!', 'We need extra football!', 'Four quarters couldn’t settle it!',
    'Tied at the horn! Overtime!', 'Stay in your seats. It’s overtime!',
    'More snaps coming! We’re tied!', 'The gridiron gets an encore!',
    'Overtime! Back to the huddle!', 'This one’s going beyond four!',
    'We’ve got overtime on the field!',
  ],
  tie: [
    'All square at the finish!', 'Final whistle! It’s a tie!', 'Even after four!',
    'They finish dead even!', 'Nothing separates these teams!',
    'A tie on the gridiron!', 'Four quarters, level scores!',
    'No winner today! What a game!', 'A draw at the final whistle!',
    'That’s it, folks. A tie!',
  ],
  win: [
    '{team} take the win!', 'Final whistle! {team} win it!',
    'The field belongs to {team}!', 'What a finish for {team}!',
    'The game ball goes to {team}!', '{team} come out on top!',
    'That’s a victory for {team}!', 'On your feet for {team}!',
    'Four quarters and a win for {team}!', 'Give {team} a victory lap!',
  ],
}

const jam = {
  intro: [
    'Welcome to Code Three Jam!', 'Two on two! Turn it up!',
    'It’s hoops time in Millstadt!', 'Lace up for Code Three Jam!',
    'Four players. Two rims. Let’s fly!', 'The court is yours, Millstadt!',
    'Bring the bounce! It’s game time!', 'Who’s ready for some two on two?',
    'From the floor to the rafters, let me hear you!', 'Welcome to the hardwood!',
  ],
  matchup: [
    '{home} and {away} take the floor!', 'On the court, {away} at {home}!',
    '{home} square off with {away}!', 'Get up for {away} and {home}!',
    'It’s {home} against {away} on the hardwood!', '{away} meet {home} at center court!',
    'Two on two! {home} versus {away}!', 'The starting pairs, {away} and {home}!',
    '{home} welcome {away} to the court!', 'Ready for the tip, {away} and {home}!',
  ],
  tip: [
    'Let’s hoop!', 'We’re underway!', 'Ball’s live!', 'Here comes the first possession!',
    'First trip up the floor!', 'Let’s get this game moving!', 'Start the clock!',
    'Time to run the floor!', 'And we’re off!', 'First touch of the game!',
  ],
  restart: [
    'Back on the court!', 'New period! Let’s run!', 'Here we go again!', 'Ball’s back in!',
    'Play resumes!', 'Let’s get rolling again!', 'Fresh legs! Fresh clock!',
    'We’re back on the hardwood!', 'And the clock starts again!', 'Back to the action!',
  ],
  drive: [
    'Attacking the rim!', 'Going straight to the hoop!', 'Here comes the drive!',
    'Driving hard!', 'Room in the lane!', 'Turning on the jets!',
    'The paint is calling!', 'To the basket!', 'Making a run at the rim!',
    'Heading for the cup!',
  ],
  lob: [
    'Lob!', 'Up it goes!', 'Looking for the lob!', 'Pass in the air!',
    'High delivery!', 'Up top!', 'Reach for it!', 'Above the rim!',
    'Here’s the toss!', 'Who’s up there?',
  ],
  basket: [
    'Two points!', 'Bucket!', 'Drops for two!', 'That one falls!', 'Put up a pair!',
    'Through the net!', 'Good for two!', 'And it drops!', 'Cash it in!',
    'Two more on the board!',
  ],
  dunk: [
    'Dunk!', 'Slams it down!', 'Up high and home!', 'Rattles the rim!',
    'What a slam!', 'Throws it down!', 'Above the crowd! Boom!',
    'Down through the hoop!', 'That rim just got a workout!', 'Big air! Bigger finish!',
  ],
  three: [
    'Three!', 'From beyond the arc!', 'Buried it for three!',
    'Long range! Got it!', 'Three more!', 'Way outside! Yes!',
    'That’s a triple!', 'Splash for three!', 'Three points from way out!',
    'Deep range! Money!',
  ],
  oop: [
    'Alley-oop!', 'Up and in! What a feed!', 'A perfect alley-oop!',
    'Lob and finish!', 'Two players, one big slam!', 'Caught it in the clouds!',
    'Served up and slammed down!', 'Right on time! Alley-oop!', 'That’s how you finish a lob!',
    'A pass with altitude!',
  ],
  shatter: [
    'Glass everywhere!', 'There goes the backboard!', 'Shattered it!',
    'Bring out a new backboard!', 'That dunk cracked the whole board!',
    'Crash! Look at that glass!', 'The rim’s got no roof!',
    'That backboard didn’t stand a chance!', 'Backboard confetti!', 'The glass just retired!',
  ],
  fire: [
    'Three straight buckets! On fire!', 'That shooter is on fire!',
    'Three in a row! Somebody guard that hand!', 'Red hot from the floor!',
    'Another bucket! That’s three straight!', 'Three straight! The net is smoking!',
    'That’s a hot hand!', 'Caught fire! Three in a row!',
    'On fire! Feed that scorer!', 'Three straight makes! Too hot to handle!',
  ],
  block: [
    'Blocked!', 'No shot today!', 'Big swat!', 'Denied at the rim!',
    'What a block!', 'Up goes the hand!', 'Send it the other way!',
    'Knocked out of the air!', 'Oh, that shot got erased!', 'The sky belongs to the defense!',
  ],
  shove: [
    'A little elbow room!', 'Big bump!', 'Clearing some space!',
    'Shoulders in the lane!', 'That’s some contact!', 'Oh, what a shove!',
    'Makes room in a hurry!', 'A bump on the hardwood!', 'A little push and go!',
    'Moving some furniture!',
  ],
  rebound: [
    'Rebound!', 'Secures the ball!', 'Scoops it up!', 'Back in control!',
    'There’s the recovery!', 'Pulls it in!', 'Wins the scramble!',
    'Snags the ball!', 'Got the loose one!', 'Ball recovered!',
  ],
  steal: [
    'Stolen!', 'Picked clean!', 'The defense takes it!', 'Swipe!',
    'Quick hands! Other way!', 'A steal on the floor!', 'That ball changes hands!',
    'Read it perfectly!', 'Snatched it right away!', 'Defense turns to offense!',
  ],
  miss: [
    'No good!', 'Won’t fall!', 'Too much rim!', 'Missed it!',
    'That shot stays out!', 'No bucket!', 'Not this time!',
    'Can’t get it to drop!', 'Off target!', 'That one won’t go!',
  ],
  turnover: [
    'Shot clock!', 'Too late! Turnover!', 'Shot clock runs out!',
    'Time’s up on that possession!', 'No shot in time!', 'A shot clock violation!',
    'Beat by the shot clock!', 'Shot clock! Other way!',
    'No time left to shoot!', 'Turn it over! The shot clock wins!',
  ],
  comeback: [
    'And here comes the run!', 'The gap just got smaller!', 'We’ve got a rally!',
    'That basket lights the fuse!', 'The court just tilted!',
    'That bucket brings them back!', 'The comeback has legs!',
    'This crowd can sense a run!', 'Back in the picture!',
    'They won’t go away!',
  ],
  late: [
    'Final seconds! Look up!', 'Clock’s almost gone!', 'Time for one more bucket?',
    'Get a shot up!', 'Hurry! The buzzer’s coming!', 'A handful of seconds!',
    'Who wants the last shot?', 'Race that buzzer!', 'It’s crunch time!',
    'Don’t hold it too long!',
  ],
  break: [
    'That ends the quarter!', 'There’s the buzzer!', 'Quarter’s in the books!',
    'Take a breather!', 'Back to the sidelines!', 'Clock hits zero!',
    'That’s it for the quarter!', 'Time for a quick break!', 'The buzzer stops play!',
    'A pause on the hardwood!',
  ],
  overtime: [
    'Tied at the buzzer! Overtime!', 'Another minute of hoops!',
    'We need sixty more seconds!', 'Overtime! Who’s got the legs?',
    'Extra time on the hardwood!', 'Still tied! One more minute!',
    'Nobody’s leaving this court yet!', 'Bonus basketball! We’re tied!',
    'More hoops! Get that clock ready!', 'Overtime! Another sixty on the clock!',
  ],
  win: [
    '{team} win on the hardwood!', 'That’s the game! {team} win!',
    'Make some noise for {team}!', 'This court belongs to {team}!',
    '{team} take the game!', 'A standing ovation for {team}!',
    'The buzzer sounds. {team} win!', 'Give {team} the game ball!',
    'All eyes on the winners, {team}!', 'What a night on the court for {team}!',
  ],
}

const slugfest = {
  intro: [
    'Welcome to Tuffy Mueth Field!', 'Let’s play ball, Millstadt!',
    'Welcome to Code Three SlugFest!', 'Five innings. Bring your best swing!',
    'We’re ready for baseball in Millstadt!', 'First pitch coming up at Tuffy Mueth Field!',
    'Grab your glove! It’s game time!', 'The diamond is ready for Code Three SlugFest!',
    'Bats up, Millstadt!', 'Settle in for some baseball!',
  ],
  matchup: [
    'At Tuffy Mueth Field, {away} and {home}!', '{away} visit {home} on the diamond!',
    '{home} take the field against {away}!', 'Leading off, {away}. In the field, {home}!',
    'Today’s ballgame, {away} versus {home}!', 'Play ball! {away} at {home}!',
    '{away} and {home} are ready for baseball!', 'Two dugouts. {away} and {home}!',
    '{home} host {away} in Millstadt!', 'On the diamond, {home} meet {away}!',
  ],
  // Long flies only. A catch at the wall is still possible.
  drive: [
    'Deep drive!', 'Back toward the fence!', 'That ball is carrying!',
    'Way back!', 'Look up!', 'Long way to go!', 'Driven deep!',
    'This one’s got wings!', 'Heading for the wall!', 'Watch this one fly!',
  ],
  gap: [
    'Into the gap!', 'Splits the outfield!', 'That’s rolling a long way!',
    'Room in the alley!', 'Finds open grass!', 'Outfielders on the move!',
    'Between the fielders!', 'Watch the runner!', 'That’s in the alley!',
    'A drive to the gap!',
  ],
  strike: [
    'Strike!', 'There’s a strike!', 'Count it as a strike!', 'Right in the zone!',
    'The pitcher wins that one!', 'Make it a strike!', 'That’s in there!',
    'Chalk up a strike!', 'That pitch is good!', 'Another one for the arm!',
  ],
  miss: [
    'Swing and a miss!', 'Swings through it!', 'Nothing but air!', 'A big cut! No contact!',
    'The bat comes up empty!', 'Missed on the swing!', 'A swing and a breeze!',
    'That one dodged the bat!', 'Took a rip and missed!', 'A whiff at the plate!',
  ],
  looking: [
    'Called strike!', 'Watched it go by!', 'No swing. Strike!', 'Caught looking!',
    'Takes a strike!', 'The bat stays still!', 'Strike on the take!', 'In without a swing!',
    'Let that one pass!', 'That’s a strike looking!',
  ],
  strikeout: [
    'Strike three!', 'That’s a strikeout!', 'Three strikes! You’re out!',
    'Put a K in the book!', 'Back to the dugout!', 'Strike three at the plate!',
    'The pitcher gets the K!', 'Three strikes, one out!', 'That’s the third strike!',
    'A strikeout on the mound!',
  ],
  batFire: [
    'Three hits in a row! On fire!', 'That lineup’s on fire!', 'Three straight hits! Red hot!',
    'The bats are blazing!', 'That’s three straight! Keep the bats moving!',
    'Another hit! This lineup’s cooking!', 'Three hits running! Look at that dugout!',
    'Those bats are on fire!', 'One hit after another! That’s three!',
    'Hot bats! Three straight knocks!',
  ],
  armFire: [
    'Three straight strikeouts! On fire!', 'That arm is blazing!', 'Three Ks in a row!',
    'The mound is on fire!', 'Another strikeout! Three straight!',
    'That pitcher’s red hot!', 'Three in a row! Listen to that glove pop!',
    'Three straight Ks! What a run!', 'On fire! Nobody can touch that pitch!',
    'Three straight strikeouts! Bring the heat!',
  ],
  flyOut: [
    'Fly ball caught!', 'Glove closes! Out!', 'That’s a fly out!',
    'Under it. Got it!', 'Caught on the fly!', 'Up it goes, down for an out!',
    'Drops right into the glove!', 'A catch for the out!',
    'No trouble on that fly!', 'One up, one caught!',
  ],
  dive: [
    'Diving catch!', 'Full stretch! Got it!', 'What a dive!', 'Caught it off the grass!',
    'Laid out for the grab!', 'Airborne for the out!', 'A dive and a beauty!',
    'Glove first! Made the catch!', 'That dive stole a hit!', 'Grass stains for the out!',
  ],
  wall: [
    'Robbed at the wall!', 'Brings it back! What a catch!', 'Climbs the fence! Got it!',
    'Stole a home run!', 'Up the wall for the out!', 'The glove beats the fence!',
    'A catch at the very top!', 'That ball was gone until the glove showed up!',
    'Reaches up and brings it home!', 'A home run turns into an out!',
  ],
  single: [
    'Base hit!', 'There’s a single!', 'Safe at first!', 'That’s good for one!',
    'First base is taken!', 'A clean single!', 'On with a hit!',
    'Put a runner on first!', 'A hit and a bag!', 'A single on the card!',
  ],
  double: [
    'Stand it up at second!', 'Two bases!', 'That’s a double!', 'In at second!',
    'Safe with a double!', 'A two-base hit!', 'A pair of bags!',
    'Double in the gap!', 'Second base belongs to the batter!', 'Put down a double!',
  ],
  turboDouble: [
    'Turbo double!', 'Stretches it to two!', 'Hustles into second!',
    'A single turns into a double!', 'Takes the extra bag! Safe at second!',
    'Those wheels earn two!', 'Turbo all the way to second!',
    'Two bases on pure speed!', 'Hits the gas! That’s a double!',
    'That runner flew into second!',
  ],
  turboTriple: [
    'Turbo triple!', 'All the way to third!', 'Stretches it into a triple!',
    'Turns on the jets for three!', 'Safe at third! What a sprint!',
    'Two wasn’t enough! Make it three!', 'Turbo earns a triple!',
    'Three bags in a flash!', 'Rounds second and takes third!', 'A triple on those wheels!',
  ],
  homer: [
    'Home run!', 'That ball is gone!', 'Out of Tuffy Mueth Field!',
    'Over the fence! Home run!', 'Send that ball a postcard!',
    'Touch ’em all!', 'Gone! Take the long way home!', 'That one’s leaving Millstadt!',
    'Clear the fence! It’s out!', 'Home run! Listen to this ballpark!',
  ],
  grandSlam: [
    'Grand slam!', 'Four runs on one swing!', 'Bases loaded, bases empty!',
    'Out with the bases full!', 'A grand slam at Tuffy Mueth Field!',
    'One swing brings all four home!', 'The whole diamond comes home!',
    'A four-run blast!', 'Grand slam! The dugout erupts!', 'Everybody scores! Grand slam!',
  ],
  score: [
    'A run comes home!', 'Touch the plate!', 'They score!',
    'Put a run on the board!', 'Home safely!', 'A runner crosses!',
    'There’s a run!', 'That hit brings a run in!', 'They cash in!',
    'A run across the plate!',
  ],
  comeback: [
    'That run gets them back in it!', 'Here comes the rally at the plate!',
    'The dugout’s on its feet!', 'That swing changes the ballgame!',
    'The bats have come alive!', 'We’ve got a ballgame again!',
    'Here they come on the diamond!', 'The rally is rolling!',
    'That run has this place buzzing!', 'The comeback is alive!',
  ],
  // Late means two outs in the bottom of the fifth or later, never a clock.
  late: [
    'Down to the last out!', 'Two away. Make it count!', 'One out left to work with!',
    'The dugout needs a hit!', 'Keep that inning alive!', 'Two outs. No room for error!',
    'The game could end right here!', 'One out from the finish!',
    'Who’s got a two-out hit?', 'Last out pressure!',
  ],
  overtime: [
    'Extra innings!', 'Still tied! More baseball!', 'Keep those gloves out!',
    'Another inning at Tuffy Mueth Field!', 'We’re going to extras!',
    'Nobody’s going home yet!', 'This ballgame needs another inning!',
    'Bonus baseball in Millstadt!', 'All even. Back to the diamond!',
    'Keep the lights on! Extra innings!',
  ],
  walkoff: [
    'Walk-off! That’s the ballgame!', 'The winning run comes home!',
    'That hit wins it!', 'Game over on one swing!', 'They walk it off!',
    'A walk-off in Millstadt!', 'Home plate wins the game!',
    'The run is in! Ballgame!', 'The dugout clears to celebrate!',
    'A walk-off at Tuffy Mueth Field!',
  ],
  win: [
    '{team} win the ballgame!', 'A win on the diamond for {team}!',
    'Hats off to {team}!', 'That’s the final! {team} win!',
    'The victory goes to {team}!', '{team} take it at Tuffy Mueth Field!',
    'A big hand for {team}!', 'Ballgame! {team} come out on top!',
    'That’s a wrap on the diamond. {team} win!', 'A round of cheers for {team}!',
  ],
}

// Situational calls use verified play state.
Object.assign(ice, {
  "powerSave": [
    "That rocket lands in the mitt!",
    "A laser! And the goalie says no!",
    "All that power, still no goal!",
    "A cannon blast, turned aside!",
    "How do you even see that shot?",
    "That puck was smoking! What a save!",
    "Big blast! Bigger stop!",
    "The keeper just caught lightning!",
    "Oh, the goalie felt that one!",
    "Full power! Stonewalled!"
  ],
  "equalizer": [
    "That goal ties it!",
    "And we’re square on the ice!",
    "Right back to even!",
    "Tie game! That bench just erupted!",
    "There goes the lead! It’s level!",
    "Clean slate on the scoreboard!",
    "One shot! One tie game!",
    "We’re all even in the rink!",
    "They light the lamp to tie it!",
    "Even again! Listen to this place!"
  ],
  "otGoal": [
    "Overtime magic! That’s the winner!",
    "Last shot of the night! Goal!",
    "Goal! They’re piling onto the ice!",
    "They win it in overtime!",
    "One goal ends it! There it is!",
    "Overtime is over! Light the lamp!",
    "Game winner! The ice is shaking!",
    "That puck just ended overtime!",
    "Sudden death! Sudden victory!",
    "Goal! The whole bench hits the ice!"
  ]
})
Object.assign(jam, {
  "buzzerBeater": [
    "Just in time! Count it!",
    "They beat the clock!",
    "That shot came with a deadline!",
    "Tick, tick, splash!",
    "One last look! Money!",
    "A bucket with seconds to spare!",
    "They got it off! It drops!",
    "Ice cold with the clock running down!",
    "Late bucket! This place is jumping!",
    "They race the clock and win!"
  ],
  "chaseDown": [
    "Chased it down! Rejected!",
    "Rearview mirror! Check it!",
    "From behind! Clean block!",
    "Caught up at the rim!",
    "Here comes the trailer! Swatted!",
    "A sprint and a stop!",
    "What a recovery block!",
    "They tracked that one all the way!",
    "Flying in from behind!",
    "A footrace to the rim! Defense wins!"
  ],
  "posterDunk": [
    "Get that one framed!",
    "Up and over the defense!",
    "Two players up! One on the poster!",
    "Oh, that’s a mural!",
    "Right over the contest!",
    "Front row seat to a monster dunk!",
    "They brought a defender along for the ride!",
    "Straight over the top! Jam!",
    "Packed it over the defense!",
    "Somebody print that poster!"
  ]
})
Object.assign(slugfest, {
  "loaded": [
    "Bases full! No room left!",
    "Three on! Here comes the pitch!",
    "A runner at every stop!",
    "Nowhere to put this hitter!",
    "Bases loaded! Crowd on its feet!",
    "Look at all that traffic!",
    "The bags are packed!",
    "They’re loaded! One swing could clear them!",
    "Every base has company!",
    "A full house on the diamond!"
  ],
  "twoOut": [
    "Two down. Protect that plate!",
    "Two outs, two strikes!",
    "One strike from the dugout!",
    "Last strike of the half? Let’s see!",
    "Two outs! Two strikes on the hitter!",
    "One pitch could change sides!",
    "Two gone. Keep that bat alive!",
    "Down to one strike here!",
    "Two outs! Can they stay alive?",
    "One strike from getting out of this!"
  ],
  "rbiDouble": [
    "Two bags and a run!",
    "A double brings one home!",
    "Extra bases! Cash in that run!",
    "In to score on the double!",
    "That double gets a run across!",
    "Second base and a payday!",
    "Ring up a run on that double!",
    "A run scores! The batter takes two!",
    "An R B I double!",
    "Touch home! That’s a double!"
  ]
})
Object.assign(blitz, {
  "fourthDown": [
    "Fourth down! All in!",
    "Last chance to move the chains!",
    "Fourth down gamble!",
    "One play to keep it!",
    "It all rides on fourth!",
    "Make it or give it up!",
    "Fourth down! Here we go!",
    "The defense needs one stop!",
    "Fourth down! No turning back!",
    "Last shot at the marker!"
  ],
  "goalLine": [
    "They can smell the end zone!",
    "Inside the ten!",
    "The goal line is right there!",
    "Knocking on the door!",
    "Close enough to taste it!",
    "Watch the goal line!",
    "The field just got short!",
    "A few yards from seven!",
    "Deep in scoring territory!",
    "Can they punch it in?"
  ],
  "conversion": [
    "They got it on fourth!",
    "New life on fourth down!",
    "Fourth down paid off!",
    "That gamble moves the chains!",
    "A clutch fourth down conversion!",
    "They keep the drive alive on fourth!",
    "What a time for a first down!",
    "Fourth down to first down!",
    "They needed it! They got it!",
    "One chance! They move the sticks!"
  ]
})

Object.assign(slugfest, {
  "derbyIntro": [
    "Welcome to the Home Run Derby!",
    "Ten pitches! How many can you send out?",
    "Time to swing for the fences!",
    "The Home Run Derby starts right here!",
    "Let’s put some baseballs in orbit!",
    "Ten chances to clear the wall!",
    "Derby time! Let’s see that swing!",
    "Bring the power to the plate!",
    "Find the sweet spot! It’s derby time!",
    "Let’s see who owns the long ball!"
  ],
  "derbyMiss": [
    "That one stays in the park!",
    "Not enough carry!",
    "It lands short of the fence!",
    "Oh, it runs out of steam!",
    "That ball stays inside!",
    "The fence wins this round!",
    "Needed a little more lift!",
    "That one comes down in play!",
    "No souvenir this time!",
    "That one won’t make it out!"
  ],
  "derbyLast": [
    "Last pitch of the round!",
    "One more swing! Make it count!",
    "The final ball! Here we go!",
    "Last chance for a souvenir!",
    "One left! Bring the power!",
    "Swing big! This is it!",
    "One pitch left in the tank!",
    "Last ball! The crowd wants one more!",
    "One last shot at the fence!",
    "Finish strong! Final pitch!"
  ],
  "moonshot": [
    "Four fifty and counting!",
    "That one needs a flight plan!",
    "Somebody get a telescope!",
    "That’s over four hundred fifty feet!",
    "That baseball left the neighborhood!",
    "Forget the fence! Look past the trees!",
    "A monster shot! Look at that distance!",
    "They’ll need a map to find that one!",
    "That is some serious launch power!",
    "That one has its own zip code!"
  ],
  "derbyEnd": [
    "That’s the derby! Give them a hand!",
    "Round complete! Let’s hear it!",
    "Put the bats down! That’s the derby!",
    "Ten pitches in the books!",
    "Give our sluggers a round of applause!",
    "That’s it from the home run derby!",
    "That’s all ten! What a crowd!",
    "Derby complete! Check the board!",
    "Hats off to the hitters!",
    "And that wraps up the derby!"
  ]
})

// Aliases share the exact same recordings and rotation. Only real, independent
// recording banks appear in Object.entries(calls[sport]) for offline export.
// In Blitz use sackFire for defensive streaks. In SlugFest use armFire for Ks,
// wall for robbed homers, and walkoff only after the winning run crosses.
export const callAliases = {
  ice: {score: 'goal', streak: 'fire', block: 'save', breakaway: 'drive', final: 'win'},
  blitz: {score: 'touchdown', streak: 'receiverFire', hitBig: 'hit', save: 'turnover',
    steal: 'pick', miss: 'incomplete', firstDown: 'first', final: 'win'},
  jam: {score: 'basket', hit: 'shove', save: 'block', streak: 'fire', final: 'win'},
  slugfest: {hit: 'single', streak: 'batFire', save: 'dive', steal: 'wall',
    extra: 'overtime', homeRun: 'homer', final: 'win'},
}
export const calls = {ice, blitz, jam, slugfest}
for (const [sport, aliases] of Object.entries(callAliases)) {
  for (const [key, bank] of Object.entries(aliases)) {
    Object.defineProperty(calls[sport], key, { value: calls[sport][bank] })
  }
}

// Create one rotation for the lifetime of the announcer, including rematches.
// Call only when a line can actually play, not for events lost to priority.
// Recording IDs use sport/event/index, independent of the displayed team name.
// A name slot is a separately recorded clip. Play all parts in order on one
// channel. For the HUD, show the fully resolved text, never the raw template.
export function createCaller(random = Math.random) {
  const rotations = new Map()
  let lastText
  return function nextCall(sport, key, names = {}) {
    if (!Object.hasOwn(calls, sport) || !Object.hasOwn(calls[sport], key)) {
      throw new RangeError('Unknown announcer event ' + sport + '/' + key)
    }
    const event = callAliases[sport][key] ?? key
    const bank = calls[sport][event]
    let bag = rotations.get(bank)
    if (!bag?.length) {
      bag = bank.map((_, index) => index)
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1))
        const swap = bag[j]
        bag[j] = bag[i]
        bag[i] = swap
      }
      rotations.set(bank, bag)
    }
    const resolve = index => bank[index].replace(/\{(team|away|home)\}/g, (_, slot) => {
      if (!Object.hasOwn(names, slot) || typeof names[slot] !== 'string' || !names[slot].trim()) {
        throw new TypeError('Missing announcer team ' + slot)
      }
      return names[slot].trim()
    })
    let position = bag.length - 1
    let text = resolve(bag[position])
    if (text === lastText) {
      position--
      text = resolve(bag[position])
    }
    const [index] = bag.splice(position, 1)
    lastText = text
    return { sport, event, index, id: sport + '/' + event + '/' + index, text, template: bank[index] }
  }
}
