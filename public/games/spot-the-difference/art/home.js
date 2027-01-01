// Each movable item's two locations are subpaths of ONE change. Leave
// the counters, cupboard surfaces and floor in the shared painting.
const masks = [
  // Medicine and high cupboard latch
  { pin: [121, 224], path: "M76 207H105V166H150V257H76Z M74 283H120V352H74Z" },
  // Pot handle
  {
    pin: [296, 328],
    path: "M240 280H267L312 305V325H321L319 342L283 381H257V361L294 328V315L242 295Z",
  },
  // Ceiling alarm and its shadow
  { pin: [362, 56], path: "M197 0H447Q439 28 444 72L437 92H198Z" },
  // Toys on the steps
  { pin: [798, 421], path: "M736 334H831L837 429H738Z M760 445H864V501H760Z" },
  // Cleaner and high cupboard latch
  {
    pin: [551, 222],
    path: "M516 207H547V153H595V258H516Z M473 438H530L535 545H469Z",
  },
];
export default masks;
