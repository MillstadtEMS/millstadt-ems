// Every block is laid out separately, read west to east and north to south.
// Two digits per road control point (column / row). The letter at each search
// position sets a foreground cover: tree, crowd, booth, car, hedge, balloons.
// * = comparison vehicle, S_ = station and its occupied second lot.
const Atlas = (() => {
 const worlds=['Station Open House','Downtown Millstadt','South Mulberry','Route 163','Town Festival','Theme Park','Winter Snow Day','Storm Response','Night Lights','Mega Mutual Aid Scene'];
 const pages=[];
 // Closest fleet matches first, by cab, window placement, stripe geometry and markings.
 // Keep the vehicle IDs literal so adding to RIGS cannot change these relationships.
 function nearTwins(id){
  const ranked={
   __proto__:null,
   'r-millstadt':'r-f550 d-ram d-mv d-teslamedic r-metrowest',
   'r-f550':'r-millstadt d-ram d-durastar d-teslamd r-metrowest',
   'r-transit':'r-reserve r-ofallon r-metrowest r-francois r-green',
   'r-reserve':'r-transit r-metrowest r-ofallon r-francois r-gerald',
   'r-braun':'r-green r-mascoutah r-gerald r-francois r-medic10',
   'r-green':'r-braun r-transit r-gerald r-mascoutah r-medic10',
   'r-columbia':'r-alton r-abbott r-christian r-ofallon r-gerald',
   // Match the side stripe, window and cab roof before falling back to a similar color.
   'r-dupo':'r-fenton r-troy r-creve r-granite r-mehlville',
   'r-mascoutah':'r-gerald r-ofallon r-medstar r-medic10 r-francois',
   'r-monroe':'r-mehlville r-edwardsville r-fenton r-granite r-troy',
   'r-ofallon':'r-reserve r-gerald r-alton r-francois r-transit r-metrowest',
   'r-abbott':'r-alton r-columbia r-francois r-ofallon r-medstar',
   'r-medstar':'r-mascoutah r-cardinal r-francois r-medic10 r-gerald',
   'r-mehlville':'r-monroe r-edwardsville r-highland r-medic2 r-creve',
   'r-highland':'r-medic2 r-mehlville r-edwardsville r-creve r-robertson',
   'r-granite':'r-fenton r-troy r-collinsville r-monroe r-dupo',
   'r-creve':'r-dupo r-highland r-fenton r-medic2 r-blackjack',
   'r-fenton':'r-troy r-granite r-dupo r-mehlville r-monroe',
   'r-collinsville':'r-granite r-troy r-fenton r-robertson r-blackjack',
   'r-edwardsville':'r-mehlville r-blackjack r-robertson r-medic2 r-monroe',
   'r-university':'r-medic9 r-mehlville r-robertson r-edwardsville r-stcharles',
   'r-stcharles':'r-robertson r-westcounty r-medic2 r-frontenac r-edwardsville',
   'r-metrowest':'r-reserve r-transit r-ofallon r-francois r-f550',
   'r-westcounty':'r-stcharles r-robertson r-blackjack r-mehlville r-granite',
   'r-gerald':'r-mascoutah r-francois r-medic10 r-ofallon r-alton',
   'r-medic10':'r-gerald r-mascoutah r-francois r-ofallon r-alton r-medic2',
   'r-childrens':'r-christian r-frontenac r-columbia r-stcharles r-university',
   'r-frontenac':'r-christian r-stcharles r-blackjack r-robertson r-childrens',
   'r-blackjack':'r-robertson r-edwardsville r-westcounty r-medic2 r-frontenac',
   'r-francois':'r-gerald r-ofallon r-reserve r-medic10 r-mascoutah r-transit',
   'r-robertson':'r-stcharles r-blackjack r-westcounty r-edwardsville r-mehlville',
   'r-troy':'r-fenton r-granite r-collinsville r-dupo r-mehlville',
   'r-alton':'r-abbott r-ofallon r-columbia r-gerald r-medic10',
   'r-christian':'r-childrens r-frontenac r-columbia r-stcharles r-robertson',
   'r-cardinal':'r-medstar r-francois r-mascoutah r-medic10 sccad-ambubus',
   'r-medic9':'r-university r-medic2 r-monroe r-fenton r-dupo',
   'r-medic2':'r-mehlville r-highland r-blackjack r-medic9 r-medic10',
   // The two SCCAD bodies share the heart, red wave and blue surround.
   'sccad-medic':'sccad-ambubus r-abbott r-columbia r-christian r-francois',
   'sccad-ambubus':'sccad-medic r-transit r-green r-cardinal',
   // The International cabs cannot be distinguished reliably when partially hidden.
   // Only one of them may occur in a match list, never opposite the other.
   'd-m3935':'d-ram d-f550 d-mv d-teslamedic d-teslamd',
   'd-m3925':'d-m3926 d-support d-training r-ofallon r-metrowest',
   'd-m3926':'d-m3925 d-training d-support r-ofallon r-metrowest',
   'd-f550':'d-ram d-mv d-teslamedic d-m3935 d-teslamd',
   'd-ram':'d-f550 d-durastar d-teslamedic d-m3935 d-teslamd',
   'd-mv':'d-f550 d-ram d-teslamedic d-teslamd d-m3935',
   'd-durastar':'d-f550 d-ram d-teslamedic d-teslamd d-m3935',
   'd-teslamedic':'d-teslamd d-f550 d-ram d-mv d-m3935',
   'd-teslamd':'d-teslamedic d-durastar d-f550 d-ram d-m3935',
   'd-arch':'d-air',
   'd-air':'d-arch',
   'd-training':'d-support d-m3926 d-m3925 sccad-medic',
   'd-support':'d-training d-m3925 d-m3926 sccad-medic'
  };
  return ranked[id] ? ranked[id].split(' ') : [];
 }
 function world(w,script){
  for(const line of script.trim().split('\n')){
   const [title,story,roads,layout,request]=line.split('|'),cells=layout.split(' ');
   if(cells.length!==6||cells.some(s=>s.length!==8))throw Error(title+' · '+cells.filter(s=>s.length!==8));
   const n=pages.length+1, marks=[...cells.join('')].filter(c=>'abcdef'.includes(c));
   const ids=Object.keys(RIGS), wanted=request.split(' ').map(i=>ids[+i]);
   if(!marks.length||marks.length!==wanted.length||wanted.some(v=>!v)||new Set(wanted.map(identity)).size!==marks.length)throw Error('Check fleet '+title);
   // Rigs from the same fleet can share a page only if a visible
   // feature tells them apart. Two near-identical International bodies,
   // or two renderings of the same unit, would make a guess unavoidable.
   const all=cells.join(''), extras=[];
   const room=[...all].flatMap((type,slot)=>'S_~L=U&abcdef*'.includes(type)?[]:[slot]);
   const mix=k=>{let z=Math.imul(n*196613+k,0x45d9f3b);z=Math.imul(z^(z>>>16),0x45d9f3b);return(z^(z>>>16))>>>0};
   room.sort((a,b)=>mix(a)-mix(b));
   // Keep the original landmarks. These rigs tuck into the edge of the
   // crowd, a stand or a shop instead of taking a whole lot of their own.
   extras.push(...room.slice(0,17));
   const choices=ids.filter(id=>!wanted.some(t=>identity(t)===identity(id)));
   const others=[],count=all.split('*').length-1+extras.length;
   function add(pick){
    if(!pick)throw Error('Not enough distinct rigs on '+title);
    others.push(pick);
    for(let j=choices.length-1;j>=0;j--) if(identity(choices[j])===identity(pick))choices.splice(j,1);
   }
   // Give every target first choice of its closest available counterpart.
   // Then add second choices before filling the rest of the street.
   for(let pass=0;pass<2;pass++)for(const id of wanted){
    const twin=nearTwins(id).find(t=>choices.includes(t));
    if(twin)add(twin);
   }
   while(others.length<count){
    const i=others.length,match=family(wanted[i%wanted.length]);
    const similar=choices.filter(id=>family(id)===match);
    const pool=similar.length&&i<Math.max(8,wanted.length*3)?similar:choices;
    add(pool[mix(301+i)%pool.length]);
   }
   // Distribute the close matches across the scene, away from a fixed row.
   for(let j=others.length-1;j>0;j--){
    const i=mix(1100+j)%(j+1);
    [others[i],others[j]]=[others[j],others[i]];
   }
   // On the first visit, none of the old answers work. The next two
   // searches use disjoint lots in this same hand-drawn neighborhood.
   const sites=[...all].flatMap((type,i)=>type==='*'||extras.includes(i)?[i]:[]);
   sites.sort((a,b)=>mix(a+741)-mix(b+741));
   const spots=[0,1,2].map(r=>sites.slice(r*marks.length,(r+1)*marks.length));
   pages.push({n,w,title,story,roads:roads.split('/'),cells,wanted,others,extras,marks,spots,round:0,hides:spots[0]});

  }
 }
 function identity(id){return ['d-mv','d-durastar'].includes(id)?'International':RIGS[id].slice(0,2).join('/')}
 function family(id){
  if(id==='d-arch'||id==='d-air')return 'air';
  if(id.startsWith('d-')&&RIGS[id][2]==='#fff128'||['r-millstadt','r-f550','r-metrowest'].includes(id))return 'yellow';
  if(['r-childrens','r-christian','r-frontenac'].includes(id))return 'dark';
  if(id.startsWith('sccad')||RIGS[id][2].startsWith('#fff')||id==='r-columbia')return 'white';
  return 'red';
 }
 world(0,`
Welcome to the Bay|balloon|01 21 42 72/20 21 34 35/04 34 54 75|QTHS_TWH KM*PEVTX DTIXG*MN P*TEKVP* GMACDTCE HGc*PXIT|0
Pancake Breakfast|chef|00 12 33 34 65/03 23 42 51 70/44 64 74|TS_HTWQG *MEITPXV XG*T*KDM VMTPNTEe AXP*GTIC TDKEMVXT|2
Wash Day|hose|02 12 43 73/40 41 43 65/14 34 52 71|HWTQTS_G TGIP*XMP DVTECdGV MXPTKMTP *DH*T*NC XATVIPGT|3
Puppy Parade|dog|20 22 14 05/02 22 41 71/43 52 55/14 34 53 73|WQTHGTBM S_PD*NTV KXT*DME* PGCITVGP MTDPbKA* *TLXVPHT|7
Ladder Truck Picnic|fire|03 23 32 60/10 22 24 35/42 63 75/00 11 41 71|THPS_WTG *DCTTP*B VQfNTMXP PIXT**DG GMTPXV*I T*AHCEPT|1
The Lost Lunchbox|icecream|00 21 41 53 55/02 23 43 72/60 52 34 15|S_GTQWMH KM*TMPV* XTDPG*NC TaPXETDM RCNT*PVI TDKX*XGT|4
Junior Medic Day|medic|01 21 32 34 15/20 41 62 75/03 23 54 74|WBMHTS_T *VTDEP*M TPI*K*GT CXND*XTP T*PGEVcI MHTXKCDT|6
Balloons on Breese|juggle|10 12 24 45/02 22 41 51 73/14 34 53 65|GTWS_QHB TdPDVI*G X*TMBHPE *KXNeTEV TPH*DC*M M*ITEGXP|39 8
Sirens and Sundaes|camera|00 22 42 63 74/04 34 42 50/21 31 61 71|BGS_WHQM *ATVEP*T TaMCXGK* PMDT*VN* XG*TEMPI IVfDKTHX|40 9
The Crew Photo|dancer|01 31 42 62 70/10 23 25/02 13 34 74/50 52 45|QMTHS_WT DP*A*TVM TbCKMP*V BXGT*DIN PdVXCT** HMTIG*PE|41 10
`);
 world(1,`
Jefferson and Washington|camera|01 31 51 71/30 32 34 35/04 24 44 74/60 63 65|3H30Q2W3 *VP*T*VK HfX3ME*G T1GBdPTI *NMV*KM* E3HTXGBC|35 34
The Sundae Spill|icecream|02 22 42 72/10 12 15/50 52 54 75/04 34 53 73|TQW3HBT3 1IX*H*GM 3*C*VKPI EGNXMXaI *bHP*TE* VMX2D*GK|43 49
Pennies at Central Bank|juggle|01 21 41 51 72/00 12 14 15/03 23 43 63 70/40 43 45|B3T30WTH G*MV*A*X XP2KG*HV *TBc*GVP KV*EDNXe THUMX*3G|51 18
Pizza Box Relay|chef|00 20 22 24 45/01 31 61 72/50 52 54 55/03 23 34 64 74|W3BTV*GQ *K*EPXbT T3X2MX*H V*GIXT*P HMA3*ECT *dGPV3XN|13 5
West White Mail Run|bike|20 22 25/60 62 64 65/02 32 52 72/05 24 54 74|THBT3Q3W VEPBMG*V *C*KD*XE 3GEV*MHf aPTX*TV* KG3HGN*X|14 27
At the Fish Stand|duck|10 11 31 61 70/40 42 43 45/03 23 43 73/60 62 64 75|BQ0WHT3B *PV*MXE* H1I*TLGX McGDT*XT 3XT*EN*3 P*bK3VH*|22 21
Main Street Mural|dancer|00 22 42 62 70/30 31 33 35/01 21 51 71/04 34 64 75|HW3GQB3T T*PN*E*V 3X*GCT*P dHG3BVTK E*GV*aMX TDMX3H*I|30 29
Clock on the Corner|band|10 13 15/02 12 42 52 72/50 52 54 65/04 24 53 63 73|QBB3W3HT G*VT0K3a *PC*TE*X BHN*GTVP Xe*KITM* T3GD*MVE|38 44
Flowers on East Washington|balloon|01 31 41 71/20 21 23 25/70 61 64 65/04 24 44 74|WHBT3GQ3 T*VAcP*I 3X*GGTN* K3C*0GHV *E*MP*bX DTGM*IG3|46 20
The Breese Street Band|fire|00 11 21 51 71/10 12 14 25/03 23 53 73/50 52 54 55/04 34 65|Q3HTW3BX PV*D*AE* *MHG3TK3 X*NC*P*V 3GT*EH1f *Me2*GIT|15 42
`);
 world(2,`
Laurel to Mulberry|skater|40 41 43 45/01 21 41 71/03 23 43 73/20 22 25|TWHHHTQ3 G*Pc*G*E HDX*VHGL T*KC*V*C XM6bTHDG S_TG*K6X|16 50
The Tin Man Detour|kite|01 31 61 71/20 23 25/50 52 54 55/04 24 44 74|BHQG3WHT K*V*VPE* TGMX6*CG *aPIXG*6 GVE*bTM* H3TDTXKH|17 37
The Van Buren Pond|duck|03 23 43 44 55/10 12 14 15/50 51 31 01/70 72 74 65|TTGHHQGT *VC*6TV* HXG*4TLG 6*XEdCLT TPK*G*Vf *CMXKDH*|25 31
The Ten Dock Challenge|medic|20 21 23 25/01 21 51 71/04 24 54 74/60 62 63 65|T4TT5GWH M*P*G*VK 6GTV*IH6 b*5GXT*P *X6*TEc* GDTHXM6T|33 32
South Mulberry Freight|dog|00 21 41 61 70/10 11 14 15/03 13 33 63 73/50 53 55|G35T6H4G *K*PV*M* 6XTV*HT6 *Ca6E*PG GHK*LCD* T6MeGTX5|23 47
Pallet Pileup|juggle|10 11 13 15/02 22 42 62 72/40 41 43 45/70 63 65/04 14 44 74|HGT4GT5H 6*TV*K6d *MP*6GX* TV5E*DDL c*XG*K*V GHG6PH*M|24 48
Mike’s Tire Roll|bike|02 22 32 62 72/00 11 12 14 25/50 52 55/04 24 44 64 73|T4G6TTWH 65X*VH*A P*T*MC*V G6HT*VbT *EK*P*6X DGfD65*G|11 45
Custom Marble Mix-Up|camera|30 32 33 35/01 31 51 71/03 33 43 63 74/60 61 64 65|WGT5HHQT *V6*K*T* XM4E5XGC *dP6V*MA GM*TGPH6 H6GT*a*X|12 28
The White Fence Wiggle|balloon|00 12 14 15/02 12 42 72/40 42 45/60 61 64 75/04 24 54 74|HTGQW3GT D*HLXK*V *P*V6*CT DfG*M4TH E*6PT*c* T5KXG6*C|19 26
Commercial Street Convoy|hose|20 22 23 25/01 21 51 71/50 52 53 55/03 13 43 63 72/04 34 54 75|QGWTHT45 V*P*6E*M 6T*HKGT6 *CbT*P*X T6G*MV5* GXA6dT*H|36 27
`);
 world(3,`
North on Illinois 163|kite|30 32 34 35/02 22 32 52 72/60 62 64 75|7TTR9T7G T*6PG*8R *VM*aK*P R7X*TGb8 G8T9*LV* XfDHG*TT|1 43 44
Concordia Crossing|camera|20 21 23 25/01 21 41 61 71/50 52 55/04 24 44 74|WHTTGQ7R M*V*9c*E 8RGPT*6T Te7*T88X *PC*GMT* XG8HDdT7|51 18 42
The Forest Hill Bend|dog|50 51 42 34 35/01 21 41 51/03 23 33 53 75|T77T9RTQ V*K*T*8H 6G*T*L7M *aP*VE8T R8T9c*GX GDKf7*HT|6 33 39
Corn Maze Carpool|juggle|10 11 13 15/02 12 42 72/60 62 63 65/04 24 54 74|8G7TGRT7 T*9K*87V *PE*V*aM 7fT*LGV6 *6P8*X*G TDMGc7HT|7 34 47
Two Ducks and a Tractor|duck|00 21 31 51 61 72/30 32 34 35/04 34 54 64 75|TR7GTT8H *MP9*V*T LLG*8KGa eLX*TH7T *V6*CE*P G8D9R*bX|15 49 41
The Millstadt Road Mile|bike|00 12 32 52 73/20 22 24 25/60 62 65/05 24 44 64 74|GQTH7TTR 8P*T9G*X *V*fC*M* 7T6*HLcG TM*8*9PK RbGTD*X7|23 22 3
The Hay Wagon Shortcut|balloon|40 41 43 45/01 21 41 61 71/03 23 43 63 74/10 13 15|R7GT8QT7 V*P*9*Af T6HR*GXG *Kc8*V*P G*9Tb8*C 7TGDXE*H|31 37 46
Sunflowers at the Turn|icecream|20 21 32 34 45/00 11 21 51 71/50 52 54 65/04 24 44 74|TQ7GT8RH *M*V9*PK 8Gc*GH7G 76L*bX*V *PE*G*8a DTR7*TKX|0 38 19
Crest of the Hill|skater|50 52 43 45/10 12 14 05/02 32 52 72/04 24 44 64 74|7R8TT9WH A*TcX*KG *6P*V*EM Gd8R*DG8 9*V*PT*f GT8HX*7L|8 14 45
The Country Loop|fire|30 31 42 54 55/00 11 31 51 72/03 13 33 53 63 70/10 12 14 35/05 25 54 74|G7THQGRT *MP*9*K8 6aGT*R7T *V*E8f*P G8C*VG*C 7G9Tc*XH|2 36 48
`);

 world(4,`
Main Street March|band|00 21 31 61 73/03 33 51 60/22 23 14 15/04 24 55 75|BWHQBAxG *yPga*y* lE*XMT*I K*GNgEyM *uT*bPX* HmVDGhcG|10 9 29
Pies on the Green|chef|10 12 23 35/00 20 31 32 52 72/04 44 62 70/21 41 45|QBWTvHHB G*MI*XKy TP*lm*b* mM*XNgxG *eIM*GE* hAlGl*aD|25 17 26
Kites Over Rocket Park|kite|02 12 41 50/00 32 33 44 65/05 14 34 73/61 63 75|TvHsiWmG uPa*TD*l *G*xyu*D MxUT*KEm G*Ilc*v* bAN*yXPT|40 21 24
The Duck Dash|duck|04 23 42 51 71/10 32 54 55/20 22 34 14 05/61 62 64 74|BWHTgMQT *VPL*L*e DULgE*Mm y*IGmb*X xK*P*uDT *HfNXAlB|16 50 32
Lemonade Lane|icecream|01 21 41 63 75/12 23 25/00 10 32 33 52 70/04 34 53 73|HQBvWMmx x*Mm*M*I yPlG*Ihu *dN*XMK* GmTfXV*E HM*PcT*D|13 5 4
Dogs on Parade|dog|00 11 21 24 05/02 12 32 53 73/30 41 61 72/45 54 64 75|DGWQTHlH D*m*EPD* aGxy*uM* M*DgDP*K Vl*TD*he GxN*DyfT|11 20 30
Strawberry Jubilee|dancer|20 12 14 35/03 13 32 41 70/11 31 43 75/51 52 64 65|HiGWQGHB M*mX*MlN *bTPIG*E hXTNg*c* Du*IM*P* A*eKyGmM|12 28 35
The Balloon Brigade|balloon|00 20 32 35/01 12 33 64 73/05 24 34 51 60/40 51 71|HvTQBWvE xD*Al*M* *gP*fuTy Du*GmP*l XlE*I*ad *KGMTN*G|27 19 25
A Brass Band Encore|band|01 31 40 60/10 21 33 44 54 75/04 13 43 72/42 52 64 65|QWByiGGH *xgPTd*m My*Ey*XP *u*NIx*l TcA*y*MG h*XHlKf*|21 34 26
The Big Confetti Finale|juggle|00 11 41 63 73/03 23 32 52 70/30 31 24 15/50 53 55/04 44 74|vBWHikQT *l*gy*Nm fGx*XPl* y*Nm*b*P *uTE*ITc HxM*hXEG|29 42 48
`);
 world(5,`
Clown World on Saeger Road|clown|01 11 31 43 73/10 21 24 35/50 42 14 05/20 30 51 71|TiTjvHRG *Al*km*s P*hX*dy* f*GIj*NT *Em*G*lu GlVcaMPE|37 36 49 44
The Carousel Bell|kid|00 22 24 45/02 42 51 70/40 51 63 65/04 34 43 74|vHTikTsh l*b*G*xm *hGgIj*f M*DN*ul* cHE*m*XP Gx*KdGVG|45 51 18 33
Coaster Camera Club|camera|20 21 13 05/00 21 41 72/40 53 74/03 13 34 55/35 44 52 71|TjTsjvGi P*ml*b*I *Aeh*Nm* g*x*fEMT Tm*Ik*Gd TKCuP*hX|0 6 15 50
Ring Toss Ruckus|juggle|01 22 42 70/10 31 44 65/30 41 62 73/04 24 43 55/54 64 75|HiGkTjHG l*Il*hm* dEx*l*Vb M*PfTu*D lm*y*GN* *aGIPmxM|8 7 47 5
Sky Wheel Snacks|icecream|00 20 42 44 35/02 32 43 73/11 22 04/60 51 33 15/52 62 65|TiHvkHjG *IPxm*Pl e*mI*G*h uNl*g*c* Tb*uIM*D AdVXGhl*|16 22 3 13
Popcorn Planet|astronaut|10 22 24 15/01 21 31 61 70/50 32 33 45/03 13 43 64 74|jsTvTsiH e*Tk*N*M *uhI*sl* PG*dA*mf m*Il*g*P kEXaGMCx|24 23 43 28
The Duck Boat Derby|duck|00 12 33 54 75/20 21 33 35/01 21 41 51 73/04 24 51 60|TgikGTHv P*Am*c*L d*LUL*LX *hEg*gm* bTK*l*NI u*fVTPmG|32 31 1 4
A Parade of Pups|dog|10 11 41 52 72/00 21 22 14 05/30 33 44 55/03 23 43 74/70 61 63 65|GvTijDRH *Dk*aPm* Dh*yl*T* l*DXI*cE Pbg*N*Gm GuGfA*KP|40 39 20 12
The Runaway Hat|kite|02 22 33 65/10 41 62 75/00 11 13 25/04 24 53 71/40 41 52 54|vkGiHjTH *lPm*Gd* e*Ig*Nu* jh*Du*Xc *j*Vl*bG GmlKTyGA|27 33 46 41
Last Ride at Clown World|dancer|01 21 32 42 61 70/00 12 24 45/20 32 34 25/50 52 64 75/03 33 54 74|jTskvijH h*m*gb*P *GufN*hl I*Ax*G*E *ceD*lm* PGXTVlKg|10 9 11 14
`);
 world(6,`
First Snow on Laurel|snow|00 20 51 71/02 32 41 60/10 21 23 15/05 14 44 73/40 43 55|THWQtHqB p*n*GH*T *GXro*wd o*Pw*rf* Ge*o*nHP qGxVPTbp|35 38 30 17
The Cocoa Queue|chef|01 21 34 45/20 11 13 05/03 22 42 61 70/40 42 63 74/14 54 65|QWtBqHTH Tna*MX*n *p*wn*Pr ox*cTG*f *nEV*b*M GpTqHGpH|2 18 45 26
Sled Dog Express|dog|10 22 31 51 70/01 22 43 74/30 32 13 15/60 52 54 45/04 24 64 75|HqTWtQGt w*P*aDw* n*eGX*o* Tpr*D*wV *xG*fb*n qVHPGwoP|34 47 7 48
Snow Fort Headquarters|medic|00 11 23 35/02 12 32 51 71/30 41 42 65/05 24 44 63 72|WHtTqHRQ r*pr*b*K *zTG*Pc* w*N*aT*o T*rpe*Pn xGVnoGpD|42 16 40 49
The Tin Man Freeze|camera|00 10 32 43 63 75/01 21 24 05/30 51 61 72/04 24 42 51 60|HTpWQqTH *oa*z*wP TrGNT*c* *TKp*Gn* dw*X*b*V qnGzxwHp|43 3 23 1
Snowball Ballet|dancer|10 11 24 55/03 23 32 61 70/20 31 42 74/50 53 44 25/04 34 64 65|tWHTqQtH *pn*r*VP Do*fT*ca *xN*o*TP w*Gr*n*z HnwGoXGd|51 39 31 9
The Ice Carvers|fire|00 11 41 52 55/02 22 44 65/30 32 14 05/40 52 71/03 33 53 74|QTHWqtpH *zVp*N*r pG*nz*c* w*bKo*Gx *PpT*dn* HrzKwXeG|6 19 46 10
Santa’s Snack Stop|santa|01 21 41 52 71/00 12 14 35/02 32 44 75/30 41 43 55/60 63 34 05|tHqQWHqT n*V*f*nP *Xtp*ew* zD*bM*Kr *aGo*nw* HwTxPGTG|14 41 22 11
West Laurel Lights|santa|00 11 31 61 70/10 21 13 05/02 23 43 73/30 41 42 64 75/04 34 55|qHTWQqHt *xT*nb*w p*Vw*oc* H*pN*T*x *eVT*fqP znKHwVGt|5 4 20 0
Winter Carnival|band|20 12 13 24 45/00 21 42 72/01 12 43 53 74/40 51 63 65/05 24 44 71|tiQHqWtB *rh*p*t* x*en*o*P T*Nb*dfz M*w*ogTP HnTGVpXq|30 29 44 2
`);

 world(7,`
Weather Watch|umbrella|02 22 41 71/00 12 34 45/25 43 53 70/14 44 74|WZ*HBQ*T *KaC*PZb TPS_!**E cJ*MYEG* GK*dTX*: ZP*eKTVM|38 15 36 35 37
Sandbag Relay|fire|10 12 33 45/01 21 51 72/03 13 32 52 75/05 24 44 63|TRTHRHTW *C*dTK*G ZbPX*:Ga *Y~*MJ*P cK*YP*~T T*GfK*TJ|21 12 8 50 17
Lake Audrey Ducks|duck|00 21 32 35/03 23 42 61 70/40 51 63 75/04 24 54 74|ZG=LL=KT a*:TL~*b PGM*YCX* *TPK*d*G JYEcT*V: C*f*ZJ*P|25 28 13 32 24
Gooding Picnic Shelter|dog|00 11 21 52 72/70 51 33 14 05/20 32 44 65/03 23 43 74|WHTZTGHT J*M!aV*T *EX:J*PG cY*TG*bC T:*dYX*J *ePK*V*G|9 22 49 6 26
Power Cart Parade|bike|04 33 42 60/01 21 43 64 75/30 21 12 15/50 52 54 45|Q*HTBB*T *ZdP*V!a VT*?CY*G b*CJ*PT* *?VfE*MX T:K*P*cZ|31 51 43 27 48
Rain Gauge Race|juggle|20 11 04/02 32 43 63 75/40 51 61 72/15 23 43 45|TRZ*R*TH a*K~MTE* :*P*Zc*Y Jd~*CG*M *V?b*YKT G*P*XfC*|39 20 5 29 33
Umbrella Exchange|umbrella|03 22 31 60/30 32 42 44 65/00 12 24 35/61 63 74|BHTJ*QBH *b*EJ*MP TC*Ke*TY aJE*ZP*c *V:X*J*C DP*f*G*T|40 46 16 30 36
The Creek Footbridge|medic|01 31 43 65/10 21 23 05/40 61 62 74/02 22 44 54|WTGLT*JH *aY=K*PC Z*P~*d*T *E*L:MGb V?*Y*TP* *cJG*f:*|41 47 7 38 37
Windy on Washington|kite|00 22 42 53 75/02 22 34 55/30 42 51 70/04 14 32 62 73|HTWB*HQG *Z*P?aC* eECT*M*J *PKc*YT* G*bf*VZC ?:V*JD*T|3 23 1 0 45
Here Comes the Rainbow|dancer|01 11 32 52 71/10 12 23 44 75/50 52 34 25/04 24 53 73|TS_WH*ZR a*PG!*K* *V:Tb*YJ M*dP?E*T *K*eXG*f VGJ*UC*D|4 17 44 8 14
`);
 world(8,`
Light Up Laurel|camera|01 31 52 72/20 12 34 55/40 32 34 15/04 24 53 63 70|HHT^HQHW *d*V!K*T AGPXbM*J e*K*O*BT T*fE*X*G N*!P*aIM|12 18 10 42 15
Midnight Matinee|guest|02 11 40/01 22 42 63 73/20 32 35/04 24 54 72|TOHBT^QH b*M*XG*C T*!PEaK* *cTX*O*I P*GV*Xfe H*N*K*GT|34 19 25 24 50
Moon over Lake Audrey|duck|00 21 41 72/15 23 12 10/50 42 43 65/03 24 54 73|T^*==LWT *GC*LTb! a=~TE*X* *P*M*K*d Gf*VTX*C O*IT*N*c|28 2 11 32 13
Glow Stick Band|band|04 13 31 40/01 21 41 52 75/20 22 34 45/05 13 43 73|HWTNQT^B *!PaX*IG T*d*ME*b *TP*KN*J c*MVC*D* X*eI*P*T|21 35 41 33 39
Twilight at Tuffy Field|skater|00 02 22 52 71/20 31 43 35/15 23 43 63 75/40 51 61 63|Q*>GTNTH K*!*Xa*P TGVb*G*C *e*M>*TK P*TfV*X* I*J*Ed*G|51 43 49 9 40
Firemen’s Park Lanterns|balloon|03 22 32 50/01 21 43 55/60 52 63 74/05 14 44 72|THGWTHTG *^KP*!Ea TU*eV*I* *GdX*P*f c*K*N*TM C*J*^*XG|6 26 46 17 48
Main Street Pajama Party|icecream|00 11 41 61 73/30 32 14 25/02 12 43 53 75/50 52 44 45|BHQB^TWH *d*P!T*a GTc*KOM* *X*EN*IP T*f*Xb*G *MPT*CK*|7 27 5 0 3
Flashlight Tag|kid|01 11 22 42 60/10 21 34 45/30 32 43 74/15 23 43 62 70|*HQ^*TWH !a*S_G*P T*N*dcV* *MTC*!*X Pe*IK*fG D*PG*E*T|15 42 34 12 18
After Dark Fly-In|astronaut|10 21 23 45/04 24 43 63 74/01 21 42 61 70/50 52 54 35|W^TH+*ZB *bP*C&T* E*f*MVd! *G*J**TC Kc*P&*a* *XGT*P*N|48 22 28 2 19
The Tin Man Shines|fire|00 12 33 53 65/02 22 41 71/20 22 14 05/40 52 62 74|QTGHWTHB *d*^N!a* *Vf*K*TX b*IP*E*G P*M*^*c* GT*X!*VP|31 37 45 35 16
`);
 world(9,`
The Visiting Fleet|medic|01 21 32 52 70/10 12 24 45/30 42 33 15/04 24 53 64 75/60 62 73|WS_!TH+Z *aP*K*b* V*!d*E*C *P*Xc*G* f*C*J*eM T*V*N**P|14 38 44 36 10 23
Breakfast for a Hundred|chef|04 14 33 53 71/10 22 42 75/01 21 31 50/30 32 24 25/40 51 64 55|Q*WT*BHT M*b!M**K a*X*PeXM *JIc*V*d ET*X*M*P *f*K*N*T|47 21 8 1 50 24
Water Team Welcome|hose|02 12 22 31 60/00 12 23 45/20 42 63 75/40 41 43 35/04 24 54 72|T+ZL==TW d*P*~b*C *Y*V*Ea* K*X*Y*T* c*PJ*e*V *T*f*IG*|30 29 13 20 4 11
Show and Shine|camera|03 13 31 50/00 22 52 63 75/10 11 32 35/40 52 54 65/04 24 44 73|GH*+*!QT *b*CT*a* P*N*fPV* *!Ve*G*! c*P*K*dX *TM*EP*T|25 32 15 42 27 49
West Parkview Rally|dog|01 11 42 52 71/10 12 33 55/20 21 14 05/04 24 43 74/60 62 54 35|*>T*HT>G a*P*!*KG *ECb*Xf* T*J*P*+* d*V*Ic*D *eP*GN*M|18 6 26 22 28 34
Roll Call on Breese|fire|00 21 31 52 72/10 12 23 05/40 32 24 35/03 23 43 64 75/50 62 54 45|HWS_T+QT *P*fa*!* c*K*G*PE *!d*P**C *V*Jb*X* T*eN*P*M|33 39 31 37 43 35
Rotor Roundup|astronaut|02 12 31 41 70/00 21 22 44 55/20 42 53 74/04 24 63 75/50 61 62 45|Z*W+*RTH *c*&*T*a P*Vb*C** *&*M*fG* !*K*Pe*J **Td**EP|49 40 46 9 44 36
Illinois Meets Missouri|band|04 23 32 51 70/00 21 41 62 74/30 32 24 15/01 12 33 53 75/40 42 44 55|WQ*H+*BT *a*N*d*K V*b*P*I* *P*cf*E* **T!**CM *X*e*PG*|3 16 47 0 38 51
Last Call for Ice Cream|icecream|00 11 31 50/02 22 43 63 75/10 22 24 45/40 52 61 71/05 14 34 54 73|HT*Z*GQW *M*a!**I c*P*b*X* **N*e**P I*d*TI*f *C*+**VM|50 17 1 8 7 45
All Together in Millstadt|dancer|01 21 41 61 70/00 12 24 45/20 32 43 65/40 52 63 75/03 23 43 73/05 14 44 54 72|WS_*+*QT *a*N**d* P**V*b*! *c**P**G **!e**f* M*P**E*X|0 2 3 7 6 37
`);

 function variant(page,round=0){
  const base=pages[page.n-1],i=Number.isInteger(round)&&round>=0?round%base.spots.length:0;
  return i?{...base,hides:base.spots[i],round:i}:base;
 }
 return {worlds,pages,identity,family,variant,nearTwins};
})();
