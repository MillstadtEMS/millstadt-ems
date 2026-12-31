const paths = {
  back: 'M19 12H4M11 5l-7 7 7 7',
  loud: 'M3 9h4l6-5v16l-6-5H3zM16 8q4 4 0 8M19 5q7 7 0 14',
  muted: 'M3 9h4l6-5v16l-6-5H3zM17 10l5 5m0-5l-5 5',
  full: 'M3 9V3h6M15 3h6v6m0 6v6h-6M9 21H3v-6',
  go: 'M5 4l8 8-8 8m8-16 8 8-8 8',
  left: 'M15 4l-8 8 8 8',
  rotate: 'M19 6v5h-5M19 11a7.6 7.6 0 1 0-1.5 6.1',
  right: 'M9 4l8 8-8 8',
  pause: 'M8 5v14M16 5v14',
  lan: 'M8 2h8v6H8zM2 16h8v6H2zM14 16h8v6h-8zM6 16v-4h12v4M12 8v4',
  tower: 'M3 6l9-5 9 5v6l-9 3-9-3ZM3 6h18M6 14 4 23m14-9 2 9M6 14l13 8m-1-8L5 22',
  book: 'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
  people: 'M9 12a4 4 0 1 1 0-8 4 4 0 0 1 0 8ZM2 21v-2q0-4 7-4t7 4v2M16 4q6 4 0 8M18 15q4 0 4 6',
  pad: 'M8 6h8q4 0 5 6l1 5q-1 5-6-1H8q-5 6-6 1l1-5q1-6 5-6ZM8 9v5M5.5 11.5h5M15 12h.2M17.5 10h.2',
  ball: 'M3 21Q0 1 21 3q3 20-18 18ZM9 15l6-6m-7 3 4 4m0-8 4 4M3 14l7 7m4-18 7 7',
};
export const icon = (name) =>
  '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.2" aria-hidden="true"><path d="' +
  paths[name] +
  '"/></svg>';
// Hand-lettered two-line cabinet title. The cut-outs and speed lines are
// independent of OS fonts so that web and offline shells match.
export const wordmark = `<svg class="title" role="img" aria-label="Code 3 Blitz" viewBox="0 0 530 270">
<defs><g id="titleShapes" fill-rule="evenodd">
<path fill="#f9faf9" d="M0 14L14 0H64L77 13V36H49V22H28V75H49V59H77V84L64 97H14L0 83Z
M85 13L98 0H151L164 13V84L151 97H98L85 84ZM114 22V75H135V22Z
M173 0H236L253 17V80L236 97H173ZM202 22V75H224V22Z
M262 0H331V22H291V37H326V58H291V75H331V97H262Z"/>
<path fill="#f7f615" d="M351 0H436L449 13V38L434 49L449 58V83L435 97H350V74H416V60H370L378 38H416V23H350Z"/>
<path fill="#f7f615" d="M0 105H83L99 121V156L85 168L99 179V220L83 237H0Z M37 132V156H62V132ZM37 183V209H62V183Z
M108 105H147V207H188V237H108Z M195 105H234V237H195Z
M243 105H339V136H311V237H272V136H243Z
M347 105H449V133L390 207H449V237H339V208L398 135H347Z"/>
</g></defs>
<g transform="translate(65 8) skewX(-13)">
<use href="#titleShapes" transform="translate(3 12)" stroke="#050608" stroke-width="12"/>
<use href="#titleShapes" transform="translate(1 7)" stroke="#757b15" stroke-width="3"/>
<use href="#titleShapes" stroke="#0f1317" stroke-width="5" paint-order="stroke"/>
<path fill="#f9faf9" d="M-6 27L-41 32H-6ZM-6 38L-32 42H-6ZM-6 48L-24 52H-6Z"/>
<path fill="#f7f615" d="M453 182L485 177H453ZM453 170L494 165H453ZM453 158L504 153H453Z"/>
</g></svg>`;
const routes = [
  ['23,55 23,7', '157,55 157,7', '90,64 90,11'],
  ['23,55 23,35 125,21', '157,55 157,28 55,14', '90,64 90,39 138,9'],
  ['23,55 23,15 8,28', '157,55 157,15 172,28', '90,64 90,5'],
  ['23,55 30,24', '157,55 150,24', '90,64 99,50 99,11'],
  ['23,55 46,26 70,9', '157,55 120,26 120,7', '90,64 75,68 119,53 143,27'],
  ['23,55 68,68 103,55 103,11', '157,55 125,27', '90,64 68,68'],
  [
    '25,32 25,12',
    '155,32 155,12',
    '52,31 90,70',
    '128,31 90,70',
    '78,42 78,65',
    '90,42 90,64',
    '102,42 102,65',
  ],
  ['30,30 18,50', '150,30 162,50', '62,17 79,45', '118,17 111,45', '90,42 90,65'],
  ['28,30 28,8', '152,30 152,8', '90,33 90,7', '63,38 48,48', '117,38 132,48'],
  ['25,28 70,42 90,65', '155,28 110,42 90,65', '69,18 84,49', '111,18 96,49'],
  ['65,26 14,34', '115,26 166,34', '35,27 35,8', '145,27 145,8', '90,34 90,62'],
  ['90,22 90,46 60,62', '69,40 46,25', '111,40 134,25', '25,25 25,10', '155,25 155,10'],
];
export function diagram(n) {
  const line = n < 6 ? 55 : 42;
  return (
    '<svg class="diagram" viewBox="0 0 180 80" aria-hidden="true"><path stroke="#ffffff33" stroke-dasharray="4 5" d="M0 ' +
    line +
    'h180"/>' +
    [78, 90, 102]
      .map((x) => '<rect width="7" height="7" x="' + (x - 3) + '" y="' + (line - 3) + '" fill="#8097ac"/>')
      .join('') +
    routes[n]
      .map((route, i) => {
        const xy = route.split(' ').map((str) => str.split(',').map(Number));
        const [x, y] = xy.at(-1),
          [a, b] = xy.at(-2),
          color = ['#f7f615', '#f6f4db', '#5ee6fa'][i % 3];
        return `<g fill="${color}"><polyline points="${route}" fill="none" stroke="${color}" stroke-width="2.5"/><circle cx="${xy[0][0]}" cy="${xy[0][1]}" r="4"/><path transform="translate(${x},${y}) rotate(${(Math.atan2(y - b, x - a) * 180) / Math.PI})" d="M4 0L-5 4V-4Z"/></g>`;
      })
      .join('') +
    '</svg>'
  );
}
