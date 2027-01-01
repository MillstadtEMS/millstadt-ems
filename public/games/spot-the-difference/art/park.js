// 900 x 600. Clip only the changed parts of each action, leaving the rest
// of the park, including the playground, identical in both scenes.
const masks = [
  // A clean knee and bandage replace the grass and mud.
  {
    path: "M150 444 Q172 418 215 421 L230 447 222 462 202 480 208 498 185 503 169 478 147 464Z",
  },
  // The child on the bench tips forward and pinches his nose.
  {
    path: "M464 65 Q508 29 597 44 L650 75 651 135 633 187 627 208 638 232 629 246 564 239 505 219 471 193 487 131 463 122Z",
  },
  // Switch from an ice cube to cool running water.
  {
    path: "M799 340 L852 347 856 427 861 473 869 551 840 559 682 559 682 520 730 491 738 430 705 374 748 357 781 398Z",
  },
  // A shaded water break for the young player.
  {
    path: "M-5 -5 H260 V148 L226 159 183 152 131 143 124 204 121 229 110 228 94 112 -5 106Z",
  },
  // The grown-up brings a first aid kit.
  {
    path: "M354 454 L406 432 461 383 507 385 517 426 498 451 547 464 546 583 520 595 354 595Z",
  },
];
export default masks;
