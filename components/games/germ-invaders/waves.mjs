// Five waves per chapter. Each pattern gives the vertical offset of the
// seven columns. The last wave of each chapter has an escort and a boss.
export const chapters=[
  ['Sunset','line','vee','steps','wings','King Sneeze'],
  ['Sunrise','heart','ripple','peaks','arrow','Queen Fever'],
  ['Spring Rain','stairs','bowl','jagged','valley','Captain Cinder'],
  ['Fair Day','peaks','heart','arrow','diamond','King Sneeze'],
  ['Autumn','bowl','vee','diamond','steps','Duchess Chills'],
  ['Moonrise','ripple','wings','stairs','jagged','Ember Jack'],
  ['First Snow','valley','arrow','peaks','heart','Doctor Achoo'],
  ['Winter Lights','diamond','jagged','ripple','valley','King Sneeze XL']
]
const offsets={
  line:[0,0,0,0,0,0,0],vee:[0,10,20,30,20,10,0],
  steps:[0,0,14,14,28,28,28],wings:[22,10,0,20,0,10,22],
  heart:[16,0,6,22,6,0,16],ripple:[9,19,9,0,9,19,9],
  peaks:[16,0,16,32,16,0,16],arrow:[27,18,9,0,9,18,27],
  stairs:[30,25,20,15,10,5,0],bowl:[0,22,30,30,30,22,0],
  jagged:[0,28,0,28,0,28,0],valley:[0,0,20,34,20,0,0],
  diamond:[27,18,9,0,9,18,27]
}
export function wave(level){
  const theme=Math.floor((level-1)/5)%chapters.length
  const slot=(level-1)%5+1, pattern=chapters[theme][slot]
  return {theme,pattern,offsets:offsets[pattern]||offsets.line,boss:slot===5?pattern:null}
}
