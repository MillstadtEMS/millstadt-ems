// Fictional charity-night entrants. Index within a team is also ladder rank.
// Patch codes select the local agency artwork as well as the uniform lettering.
function corner(team, fighters) {
  return fighters.map((f, id) => ({ team, id, ...f }))
}

export const roster = {
  police: corner('police', [
    {
      name: 'DASH MERCER', agency: 'MILLSTADT PD', patch: 'MPD',
      build: 'athletic', skin: 1, hair: 'mercer',
      signature: 'BLUE STREAK', weakness: 'DODGE THE STREAK THEN HIT LOW',
      quote: 'RACE YOU TO THE FIRST BELL!'
    },
    {
      name: 'RAE FINCH', agency: 'COLUMBIA PD', patch: 'CPD',
      build: 'lean', skin: 3, hair: 'braids',
      signature: 'SKYLINE SWEEP', weakness: 'DUCK THEN JAB HIGH',
      quote: 'MY FOOTWORK IS ALL JAZZ.'
    },
    {
      name: 'BO PARK', agency: 'SMITHTON PD', patch: 'SPD',
      build: 'heavy', skin: 1, hair: 'buzz',
      signature: 'LOW RIDER', weakness: 'COUNTER WITH A LEFT JAB',
      quote: 'SLOW FEET. QUICK HANDS.'
    },
    {
      name: 'LEX TORRES', agency: 'SWANSEA PD', patch: 'SWPD',
      build: 'athletic', skin: 2, hair: 'curls',
      signature: 'SWITCHBACK', weakness: 'SWITCH HANDS AFTER EACH HIT',
      quote: 'I BOX BOTH WAYS. YOUR MOVE!'
    },
    {
      name: 'KIT RHODES', agency: 'BELLEVILLE PD', patch: 'BPD',
      build: 'lean', skin: 0, hair: 'crest',
      signature: 'FLASH STEP', weakness: 'JAB HIGH AFTER A LOW MISS',
      quote: 'CATCH MY GOOD SIDE, CAMERAS!'
    },
    {
      name: 'MAX BELLAMY', agency: 'ST CLAIR CO SHERIFF', patch: 'SCSO',
      build: 'heavy', skin: 3, hair: 'flint',
      signature: 'MIDNIGHT EXPRESS', weakness: 'DODGE RIGHT THEN LEFT JAB',
      quote: 'ONE MORE ROUND FOR THE KIDS!'
    }
  ]),
  fire: corner('fire', [
    {
      name: 'HANK FLINT', agency: 'MILLSTADT FIRE', patch: 'MFD',
      build: 'heavy', skin: 0, hair: 'flint',
      signature: 'BELL TOWER', weakness: 'DUCK THE TOWER THEN JAB HIGH',
      quote: 'PIE AFTER THE BELL? MY TREAT!'
    },
    {
      name: 'TESS SPARKS', agency: 'MASCOUTAH FIRE', patch: 'MAF',
      build: 'lean', skin: 1, hair: 'curls',
      signature: 'DOUBLE CLAP', weakness: 'DODGE RIGHT THEN HIT LOW',
      quote: 'CLAP TWICE IF YOU CAN HEAR ME!'
    },
    {
      name: 'LUCA VALE', agency: 'FREEBURG FIRE', patch: 'FFD',
      build: 'athletic', skin: 2, hair: 'crest',
      signature: 'BELL RINGER', weakness: 'BODY THEN RIGHT HEAD JAB',
      quote: 'THAT BELL IS MY METRONOME.'
    },
    {
      name: 'NIA CROSS', agency: 'SMITHTON FIRE', patch: 'SFD',
      build: 'athletic', skin: 3, hair: 'braids',
      signature: 'ROLLING THUNDER', weakness: 'BLOCK THEN COUNTER WITH LEFT',
      quote: 'THINK YOU KNOW MY RHYTHM?'
    },
    {
      name: 'OZZIE REED', agency: 'BELLEVILLE FIRE', patch: 'BFD',
      build: 'heavy', skin: 2, hair: 'buzz',
      signature: 'FOUR ALARM', weakness: 'RIGHT BODY THEN LEFT HEAD JAB',
      quote: 'SAVE THE LOUD CHEERS FOR ME!'
    },
    {
      name: 'JO SUMMIT', agency: 'WATERLOO FIRE', patch: 'WFD',
      build: 'lean', skin: 0, hair: 'mercer',
      signature: 'LAST LADDER', weakness: 'COUNTER LEFT THEN RIGHT LOW',
      quote: 'BEST VIEW IS FROM THE TOP!'
    }
  ])
}
