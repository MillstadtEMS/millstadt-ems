// Review sources and intended US audience are recorded in README.md.
const deck=[
 ['In the U.S., which number do you call for emergency help?', '911', '123', '555'],
 ['No tissue handy? Where should you sneeze?', 'Into your elbow', 'Into the air', 'Into your hands'],
 ['How long should you scrub your hands with soap?', 'At least 20 seconds', 'One second', 'Five seconds'],
 ['What helps a 911 dispatcher send help to the right place?', 'Where the emergency is', 'Your favorite color', 'Your favorite snack'],
 ['Where does a used tissue go?', 'In the trash', 'On a desk', 'Back in the box'],
 ['When should you hang up on an emergency call?', 'When the dispatcher says so', 'After you say hello', 'Right away'],
 ['What should you do after blowing your nose?', 'Wash your hands', 'Rub your eyes', 'Share the tissue'],
 ['When should you call 911?', 'For an emergency', 'To practice dialing', 'To ask the time'],
 ['What helps wash germs off your hands?', 'Soap and water', 'A dry towel alone', 'A quick shake']
]
export function question(level){
  const [text,answer,...others]=deck[(level-1)%deck.length]
  const correct=(level+Math.floor((level-1)/deck.length))%3
  others.splice(correct,0,answer)
  return {text,choices:others,correct,answer}
}
export function sanitize(records){
  if(!Array.isArray(records))return []
  return records.filter(e=>typeof e?.name==='string'&&/^[A-Z]{3}$/.test(e.name)&&Number.isSafeInteger(e.score)&&e.score>0)
    .map(({name,score})=>({name,score})).sort((a,b)=>b.score-a.score).slice(0,5)
}
export function qualifies(records,score){
  return score>0&&(records.length<5||score>records.at(-1).score)
}
