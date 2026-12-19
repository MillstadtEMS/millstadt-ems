// Durations in active seconds. A scene running in the background stays paused.
export const MOVIES = Object.freeze({
  truck: [
    16,
    [0, "Check the front lights"],
    [0.29, "Follow the bodywork"],
    [0.45, "Inspect the tire and wheel"],
    [0.76, "Check the work light"],
  ],
  wash: [
    16,
    [0, "Ready the wash mitt"],
    [0.15, "Work the suds across the grille"],
    [0.48, "Wipe the chrome clean"],
    [0.74, "Check the finish"],
  ],
  stretcher: [
    15,
    [0, "Prepare the cot"],
    [0.1, "Wipe down the mattress"],
    [0.5, "Clean the edges and rail"],
    [0.86, "Inspect the cot"],
  ],
  oxygen: [
    13,
    [0, "Inspect the cylinder and cart"],
    [0.24, "Check the regulator"],
    [0.41, "Read the gauge"],
    [0.77, "Check the connection"],
  ],
  stock: [
    14,
    [0, "Check the supply bag"],
    [0.12, "Load the first compartment"],
    [0.51, "Refill the second compartment"],
    [0.86, "Check the layout"],
  ],
  narc: [
    16,
    [0, "Check both seals together"],
    [0.14, "Verify the first case"],
    [0.34, "Verify the second case"],
    [0.58, "Partner verifies the count"],
    [0.8, "Confirm both entries"],
  ],
  sweep: [
    16,
    [0, "Find the loose debris"],
    [0.13, "Sweep the first row"],
    [0.34, "Clear the center"],
    [0.56, "Collect the last row in the pan"],
    [0.83, "Check the floor"],
  ],
  mop: [
    15,
    [0, "Position the mop and wringer"],
    [0.12, "Lift the dirt"],
    [0.37, "Overlap the wet passes"],
    [0.64, "Finish along the edge"],
    [0.83, "Check the clean floor"],
  ],
  blower: [
    17,
    [0, "Ready the blower"],
    [0.12, "Start the blower"],
    [0.28, "Clear the bay entrance"],
    [0.53, "Push the leaves outside"],
    [0.81, "Power down"],
  ],
  laundry: [
    14,
    [0, "Lay the towel flat"],
    [0.11, "Fold the long edge"],
    [0.37, "Fold across the middle"],
    [0.66, "Stack with the clean towels"],
  ],
  trash: [
    22,
    [0, "Collect the full bag"],
    [0.14, "Carry the bag to the door"],
    [0.21, "Walk through the bay"],
    [0.285, "Head outside to the dumpster"],
    [0.395, "Lift the lid and toss the bag"],
    [0.52, "Close the lid"],
    [0.59, "Return to the crew quarters"],
    [0.785, "Fit a fresh liner"],
  ],
  toilet: [
    14,
    [0, "Pick up the brush"],
    [0.13, "Scrub around the bowl"],
    [0.4, "Clean beneath the rim"],
    [0.62, "Return the brush to its holder"],
    [0.77, "Lower the lid"],
  ],
});

export function phase(task, t) {
  return MOVIES[task]
    .slice(1)
    .filter(([start]) => start <= t)
    .at(-1)?.[1];
}

// The legacy player advances its seven-second timeline from the timestamp
// supplied to its frame callback. Identify just that callback by its render,
// never by a minified name. Other callbacks receive the browser timestamp.
// Release on skip, completion, dialog close, navigation or script failure.
export function sceneClock(view, root, seconds) {
  const schedule = view.requestAnimationFrame;
  let running,
    player,
    last,
    time,
    closed = false;
  const active = () => !closed && root.isConnected && ["movie", "result"].includes(root.dataset.mode);
  function release() {
    closed = true;
    if (view.requestAnimationFrame === frame) view.requestAnimationFrame = schedule;
  }
  function frame(callback) {
    if (!active()) {
      release();
      return schedule.call(view, callback);
    }
    return schedule.call(view, (now) => {
      if (!active()) {
        release();
        return callback(now);
      }
      if (player && player !== callback) return callback(now);
      running = callback;
      if (callback === player) {
        time += Math.max(0, now - last) * (root.dataset.mode === "movie" ? 7 / seconds : 1);
        last = now;
      } else {
        time = last = now;
      }
      try {
        callback(time);
      } finally {
        running = null;
        if (!active()) release();
      }
    });
  }
  view.requestAnimationFrame = frame;
  return {
    rendering() {
      if (running && !player) player = running;
    },
    release,
  };
}
