// A cup run stays local to this page. Keep the same opponent after a loss.
// The first challenger rotates if the player has taken a hometown jersey.
export function cupRivals(teams,home,rng=Math.random){
  const local=[],visitors=[];
  teams.forEach((team,i)=>{
    if(i!==home)(team.id.startsWith('millstadt-')?local:visitors).push(i);
  });
  if(local.length<3&&visitors.length)local.push(visitors[Math.floor(rng()*visitors.length)]);
  return local.reverse().slice(0,3);
}

export const cupTime=39;
export function setCupRound(match,round,rookie){
  match.time=cupTime;
  // Regulation is one short final period. The regular tie, overtime, final
  // horn, score and last-ten crowd cues remain authoritative.
  match.period=3;
  match.visitorPace=(rookie?.68:.86)+.07*round;
  match.visitorGoalie=rookie?.73+.06*round:.86+.07*round;
  match.friendly=rookie;
  return match;
}

export function prizes(view){
  return [
    ['Win',view.winner===0],
    ['Shutout',view.winner===0&&!view.score[1]],
    ['Playmaker',view.totals[0].passes>=3]
  ];
}
