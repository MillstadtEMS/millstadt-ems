// Front view, 280 × 245. Upper arms remain in the body color on every cut.
const sleeve = 'M101 14 70 20Q50 23 44 43L33 74Q32 82 28 89L22 109 20 112 20 116Q16 124 16 131L10 147 5 173 4 180Q23 189 53 194L57 181 59 167 69 139 70 131 85 106Z';
const body = 'M112 10Q140 4 168 10L212 20Q199 45 211 73Q202 106 205 125L208 158 207 166Q211 186 210 199L214 226Q210 231 205 230Q175 236 140 236T75 230Q70 231 66 226L70 199Q69 185 73 166L72 158 75 125Q78 106 69 73Q81 45 68 20Z';
// Block numerals, kept upright on both sleeves.
const digits = 'M0 4 4 0H13L17 4V13L14 16 17 19V29L13 33H4L0 29V24H6V27H11V19H5V13H11V6H6V9H0ZM21 4 25 0H34L38 4V29L34 33H25L21 29V25H27V27H32V20H25L21 16ZM27 6V14H32V6Z';
const seam = (d) => `<path d="${d}" fill="none" stroke="#04101b" stroke-opacity=".32" stroke-width="1.6"/>
  <path d="${d}" fill="none" stroke="white" stroke-opacity=".42" stroke-width=".7" stroke-dasharray="1.6 1"/>`;

// Signed stops describe highlights and shadows applied over the actual fabric dye.
function light(id, [x1,y1,x2,y2], stops) {
  return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">
    ${stops.map(([at,v]) => `<stop offset="${at}%" stop-color="${v<0?'#000310':'#fff'}" stop-opacity="${Math.abs(v)}"/>`).join('')}
  </linearGradient>`;
}

export function knit(team,[base,trim,accent]) {
  const cut=team.cut??0;
  const yoke=[trim,base,accent,trim,base,accent][cut];
  const piping=[accent,trim,trim,accent,trim,trim][cut];
  const bands=[
    [[0,5,accent],[8,29,trim],[32,37,accent]],
    [[0,10,trim],[13,23,accent],[26,36,trim]],
    [[0,25,trim],[25,33,accent]],
    [[0,7,accent],[7,29,trim]],
    [[0,7,trim],[13,20,trim],[26,33,trim]],
    [[0,7,trim],[7,30,accent],[30,37,trim]]
  ][cut];
  return {bands,yoke,piping};
}

export function sweater(team,k,colors,fg,uid) {
  const [base,trim,accent]=colors,cut=team.cut??0;
  const id='jersey-'+uid+'-'+k+'-',paint=name=>'url(#'+id+name+')';
  const {bands,yoke,piping}=knit(team,colors);
  function stripes(arm) {
    const curve = arm ? (cut===3?'M6 98L43 123L83 120':'M6 105Q37 120 83 124')
      : (cut===3?'M62 169L140 186L218 169':'M62 175Q140 187 218 175');
    return bands.map(([a,b,color]) =>
      `<path d="${curve}" fill="none" transform="translate(0 ${(a+b)/2})" stroke="${color}" stroke-width="${b-a+.2}"/>`
    ).join('');
  }
  const yokeEdge=[
    'M27 47Q65 66 115 33L140 48 165 33Q215 66 253 47',
    'M27 48 60 59 111 13 140 44 169 13 220 59 253 48',
    'M27 43Q57 65 84 45L110 22 140 42 170 22 196 45Q223 65 253 43',
    'M27 45 60 55 97 40 140 61 183 40 220 55 253 45',
    'M27 37Q66 49 106 18L140 36 174 18Q214 49 253 37',
    'M27 48Q78 66 115 42L140 56 165 42Q202 66 253 48'
  ][cut];
  const shoulders=`<path d="${yokeEdge}V0H27Z" fill="${yoke}"/>
    <path d="${yokeEdge}" fill="none" stroke="${piping}" stroke-width="${cut===4?11:cut===1?7:4}"/>
    ${cut===4?`<path d="${yokeEdge}" fill="none" stroke="${accent}" stroke-width="3"/>`:''}
    <g transform="translate(0 ${cut===4?7:4})">${seam(yokeEdge)}</g>`;
  const mesh=`<rect width="280" height="245" fill="${paint('mesh')}"/>`;
  const mirrored='translate(280 0) scale(-1 1)';
  function arm(right) {
    const numTransform=right?'translate(230 85) rotate(-17)':'translate(50 85) rotate(17)';
    const side=right?mirrored:'';
    return `<g transform="${side}">
      <path d="${sleeve}" fill="${base}" stroke="#bde5ff" stroke-opacity=".36" stroke-width="1.5"/>
      <g clip-path="${paint('arm')}">
        ${shoulders}${stripes(true)}
        <path d="M0 162Q35 174 68 178V199H0Z" fill="${cut===2||cut===5?trim:base}"/>
        ${seam('M2 163Q35 175 64 179M1 176Q33 188 60 190')}
        <g transform="${side}">
          <path transform="${numTransform} scale(.79 .88) translate(-19 -16.5)" d="${digits}"
            fill-rule="evenodd" fill="${fg}" stroke="${trim}" stroke-width="3.3" paint-order="stroke"/>
        </g>
        <rect width="100" height="203" fill="${paint('armLight')}"/>
        <rect width="100" height="203" fill="${paint('top')}"/>
        <path d="M18 110Q42 127 64 119Q42 136 17 121ZM10 144Q26 164 60 158L59 167Q24 160 9 149" fill="#040717" opacity=".22"/>
        <path d="M21 110Q42 121 55 120Q33 123 20 116ZM10 148Q23 158 46 163Q20 161 8 152Z" fill="white" opacity=".19"/>
        <path d="M73 47Q60 97 34 111Q52 107 66 89L59 106 84 90ZM68 124 48 169 68 147Z" fill="#000317" opacity=".26"/>
        ${mesh}
      </g>
    </g>`;
  }
  const pleat=`<path fill="#030a17" opacity=".22" d="M71 66Q77 86 108 99Q92 96 74 82ZM77 89Q85 111 102 123Q83 117 79 104L83 136 72 154ZM69 158Q75 168 113 150Q96 164 75 169ZM72 185Q98 184 119 161Q110 181 66 193ZM74 233L85 194Q84 216 90 235ZM100 239Q100 203 122 188Q107 208 113 239Z"/>
    <path fill="#fff" opacity=".1" d="M77 59Q84 82 103 92Q78 82 77 74ZM83 96Q92 114 110 123Q93 118 83 106ZM76 172Q100 167 116 151Q101 171 74 178ZM85 234Q83 207 95 188Q86 210 94 235Z"/>
    ${seam('M69 21Q81 51 69 72M71 72Q85 111 80 139L78 164 74 228')}`;
  const laces=[0,1,2].map(i=>{
    const y=32+i*6.5,x=11-i*1.65,w=x-1.65;
    return `<g transform="translate(140 ${y})">
      <circle cx="-${x}" r="2" fill="#05111c" stroke="#bdc5d3" stroke-width=".8"/>
      <circle cx="${x}" r="2" fill="#05111c" stroke="#bdc5d3" stroke-width=".8"/>
      <path d="M-${x} 0L${w} 6.5M${x} 0L-${w} 6.5" stroke="#000" stroke-opacity=".6" stroke-width="3.5"/>
      <path d="M-${x} 0L${w} 6.5M${x} 0L-${w} 6.5" stroke="#f5f3e9" stroke-width="2"/>
    </g>`;
  }).join('');
  return `<div class="sweater" style="color:${fg}">
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 245" aria-hidden="true">
      <defs>
        <clipPath id="${id}arm"><path d="${sleeve}"/></clipPath>
        <clipPath id="${id}chest"><path d="${body}"/></clipPath>
        <pattern id="${id}mesh" width="3.4" height="4.8" patternUnits="userSpaceOnUse">
          <path d="M.7 .9v1.2M2.4 3.3v1.2" stroke="#fff" stroke-opacity=".16" stroke-width="1.4"/>
          <path d="M.7 .5v1.1M2.4 2.9V4" stroke="#020517" stroke-opacity=".28" stroke-width="1.4"/>
        </pattern>
        ${light(id+'armLight',[31,73,83,88],[[0,-.37],[10,.04],[22,.19],[43,0],[64,-.15],[78,-.07],[89,-.44],[100,-.79]])}
        ${light(id+'top',[0,14,0,106],[[0,-.32],[12,.27],[24,.08],[55,0],[83,-.04],[100,0]])}
        ${light(id+'cloth',[67,0,213,0],[[0,-.66],[5,-.22],[11,.09],[15,-.09],[22,.04],[32,0],[52,.035],[66,0],[78,-.05],[87,-.16],[91,.04],[95,-.18],[100,-.64]])}
        ${light(id+'hem',[0,135,0,239],[[0,0],[47,-.07],[78,0],[90,-.13],[95,.1],[100,-.5]])}
      </defs>
      ${arm(false)}${arm(true)}
      <path d="${body}" fill="${base}" stroke="#c2deed" stroke-opacity=".35" stroke-width="1.4"/>
      <g clip-path="${paint('chest')}">
        ${shoulders}${stripes(false)}
        <rect width="280" height="245" fill="${paint('cloth')}"/>
        <rect width="280" height="245" fill="${paint('top')}"/>
        <rect width="280" height="245" fill="${paint('hem')}"/>
        ${pleat}<g transform="${mirrored}" opacity=".83">${pleat}</g>
        ${seam('M66 224Q139 239 214 224')}
        <g transform="translate(171 221) rotate(-4)">
          <rect width="25" height="8" rx=".75" fill="#d9d8d0" stroke="#12202c" stroke-width="1"/>
          <path d="M2 2h10v4H2zM14 2h9v1h-9zm0 2h6v1h-6z" fill="#16212a"/>
        </g>
        ${mesh}
      </g>
      <path d="M104 13Q114 4 140 5T176 13Q167 34 140 62Q113 35 104 13Z" fill="#070e16" stroke="${piping}" stroke-width="2.5"/>
      <path d="M110 12Q140 3 170 12L165 21Q140 13 115 21Z" fill="${trim}"/>
      <path d="M110 12Q140 3 170 12L165 21Q140 13 115 21Z" fill="black" opacity=".45"/>
      <path d="M108 12Q140 4 172 12M110 15Q140 7 170 15" fill="none" stroke="#fff" stroke-opacity=".36"/>
      <path d="M132 13H148V21H132Z" fill="#d7d8d7"/>
      <path d="M135 15h10v2h-10zm2 3h6v1h-6z" fill="#454955"/>
      <path d="M107 11Q114 32 140 56Q166 32 173 11" stroke="${trim}" stroke-width="9" fill="none"/>
      <path d="M112 13Q119 31 140 50Q161 31 168 13" stroke="${accent}" stroke-width="2" fill="none"/>
      ${seam('M106 13Q118 41 140 58Q162 41 174 13')}
      <path d="M126 26H154L149 54 140 58 131 54Z" fill="${base}" stroke="#0c1720" stroke-opacity=".42"/>
      <path d="M132 27H148L145 51 140 55 135 51Z" fill="#080e16" opacity=".79"/>
      ${laces}
    </svg>
    <figure data-logo="${team.id}">${team.abbr}</figure>
  </div>`;
}
