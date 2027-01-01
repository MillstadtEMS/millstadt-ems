// F-550 outside the station. The cot's mask includes its shadow. The gloves
// share one target and one layer, with a separate outline for each hand.
const masks = [
  {
    path: "M121 419 H335 L452 437 V527 L411 542 L521 565 L521 600 H122 L129 540 L130 515 L121 497 Z",
    pin: [277, 486],
  },
  {
    path: "M275 31 L535 76 L541 125 L510 123 L464 108 L409 100 L359 98 L320 98 L277 89 Z",
    pin: [420, 86],
  },
  { path: "M18 352L39 344 L75 347 L93 366 L95 414 L21 416Z", pin: [55, 382] },
  {
    path: "M726 420 L740 420 L745 400 L782 398 L800 437 L775 486 L736 487Z M817 438 L840 397 L887 398 L888 446 L876 492 L838 492Z",
    pin: [763, 442],
  },
  { path: "M494 187 L511 191 L502 210 L501 219 H482 Z", pin: [496, 205] },
];
export default masks;
