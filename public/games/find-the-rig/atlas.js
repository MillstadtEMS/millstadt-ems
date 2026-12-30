// Every block is laid out separately, read west to east and north to south.
// Two digits per road control point (column / row). The letter at each search
// position is its foreground cover: tree, crowd, booth, car, hedge, balloons.
// * = comparison vehicle, S_ = station and its occupied second lot.
const Atlas = (() => {
 const worlds=['Station Open House','Downtown Millstadt','South Mulberry','Route 163','Town Festival','Theme Park','Winter Snow Day','Storm Response','Night Lights','Mega Mutual Aid Scene'];
 const pages=[];
 function world(w,script){
  for(const line of script.trim().split('\n')){
   const [title,story,roads,layout,request]=line.split('|'),cells=layout.split(' ');
   if(cells.length!==6||cells.some(s=>s.length!==8))throw Error(title+' · '+cells.filter(s=>s.length!==8));
   const n=pages.length+1, marks=[...cells.join('')].filter(c=>'abcdef'.includes(c));
   const ids=Object.keys(RIGS), wanted=request.split(' ').map(i=>ids[+i]);
   if(!marks.length||marks.length!==wanted.length||wanted.some(v=>!v)||new Set(wanted.map(identity)).size!==marks.length)throw Error('Check fleet '+title);
   const choices=ids.filter(id=>!wanted.map(identity).includes(identity(id)));
   const others=[];
   for(let i=0;i<layout.split('*').length-1;i++){
    const similar=choices.filter(id=>family(id)===family(wanted[i%wanted.length]));
    const pool=similar.length?similar:choices;
    const pick=pool[(n*7+i*13)%pool.length];
    others.push(pick);
    for(let j=choices.length-1;j>=0;j--) if(identity(choices[j])===identity(pick))choices.splice(j,1);
   }
   pages.push({n,w,title,story,roads:roads.split('/'),cells,wanted,others});
  }
 }
 function identity(id){return RIGS[id].slice(0,2).join('/')}
 function family(id){
  if(id==='d-arch'||id==='d-air')return 'air';
  if(id.startsWith('d-')&&!['d-m3925','d-m3926'].includes(id)||['r-millstadt','r-f550','r-metrowest'].includes(id))return 'yellow';
  if(['r-childrens','r-christian','r-frontenac'].includes(id))return 'dark';
  if(id.startsWith('sccad')||RIGS[id][2].startsWith('#fff')||id==='r-columbia')return 'white';
  return 'red';
 }
 world(0,`
Welcome to the Bay|balloon|01 21 42 72/20 21 34 35/04 34 54 75|QTHS_TWH KM*PEVTX DTIXGaMN P*TEKVP* GMAXDTCE HGT*PXIT|0
Pancake Breakfast|chef|00 12 33 34 65/03 23 42 51 70/44 64 74|TS_HTWQG *MEITPXV XGcT*KDM VMTPNTE* AXP*GTIC TDKEMVXT|2
Wash Day|hose|02 12 43 73/40 41 43 65/14 34 52 71|HWTQTS_G TGIP*XMP DVTEC*GV MXPTKMTP *DHbT*NC XATVIPGT|3
Puppy Parade|dog|20 22 14 05/02 22 41 71/43 52 55/14 34 53 73|WQTHGTBM S_PD*NTV KXT*DME* PGCITVGP MTDP*KAf *TLXVPHT|7
Ladder Truck Picnic|fire|03 23 32 60/10 22 24 35/42 63 75/00 11 41 71|THPS_WTG *DCTTP*B VQ*NTMXP PIXTd*DG GMTPXV*I T*AHCEPT|1
The Lost Lunchbox|icecream|00 21 41 53 55/02 23 43 72/60 52 34 15|S_GTQWMH KM*TMPVe XTDPG*NC T*PXETDM RCNT*PVI TDKX*XGT|4
Junior Medic Day|medic|01 21 32 34 15/20 41 62 75/03 23 54 74|WBMHTS_T *VTDEP*M TPI*KaGT CXND*XTP T*PGEV*I MHTXKCDT|6
Balloons on Breese|juggle|10 12 24 45/02 22 41 51 73/14 34 53 65|GTWS_QHB T*PDVI*G XaTMBHPE *KXN*TEV TPHbDC*M M*ITEGXP|39 8
Sirens and Sundaes|camera|00 22 42 63 74/04 34 42 50/21 31 61 71|BGS_WHQM *ATVEP*T T*MCXGKd PMDT*VN* XGcTEMPI IV*DKTHX|40 9
The Crew Photo|dancer|01 31 42 62 70/10 23 25/02 13 34 74/50 52 45|QMTHS_WT DP*AfTVM T*CKMP*V BXGT*DIN P*VXCTe* HMTIG*PE|41 10
`);
 return {worlds,pages,identity,family};
})();
