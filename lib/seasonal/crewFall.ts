// Elapsed seconds from a hit. Release coincides with the last loaded keyframe
// in loseGrip, slipOneHand and slipKenny. Leave the flight of the snowball intact.
export const releaseTime = (slip: boolean, single: boolean) =>
  !slip ? .43 * 1.44 : single ? .39 * 1.36 : .38 * 1.36;

export const fallDuration = (single: boolean, still: boolean) => still ? 750 : single ? 4620 : 1460;

type Member = "kenny" | "kalista" | "braeden" | "dylan" | "gabby" | "jen" | "medical-director";
type Key = [seconds: number, shoulder: number, elbow: number];
type Gesture = [left: Key[], right: Key[]];
// Angles travel out from the face, relative to each painted shoulder. A negative
// elbow angle brings a hand back up. The hands never pass through the face.
const gestures: Record<Exclude<Member, "medical-director">, Gesture> = {
  // One hand keeps the coal. Reach across to the pull ring, yank and hang under the canopy.
  kenny: [[[.12, 89, -32], [.29, 191, 92], [.38, 191, 92], [.56, 102, 24], [.7, 88, -40],
    [.88, 130, -95], [1.18, 142, -108], [1.64, 132, -97], [2.4, 138, -105], [3.6, 134, -103]], []],
  // Open both arms to balance, one shoulder low, then reach back up for the wire.
  kalista: [[[.22, 121, -37], [.38, 90, -28], [.62, 46, -25], [.81, 98, -51]],
    [[.17, 55, -36], [.36, 111, -22], [.57, 143, -66], [.81, 91, -54]]],
  // Both hands fly to the brim of the sombrero.
  braeden: [[[.18, 95, -47], [.36, 116, -112], [.48, 89, -111], [.8, 83, -106]],
    [[.19, 68, -14], [.35, 93, -110], [.49, 81, -105], [.8, 86, -110]]],
  // Alternate the arms like a swimmer, scissoring the boots in opposition.
  dylan: [[[.14, 48, -32], [.32, 145, -38], [.52, 40, -27], [.74, 138, -40]],
    [[.185, 138, -30], [.34, 33, -18], [.54, 141, -45], [.76, 48, -14]]],
  // Gabby's indignant double fold. One wrist passes above the other.
  gabby: [[[.16, 104, -35], [.37, 203, 99], [.47, 193, 107], [.81, 194, 109]],
    [[.13, 80, -25], [.36, 200, 78], [.45, 196, 82], [.81, 195, 83]]],
  // Windmill out, make one last grab, then throw both hands wide.
  jen: [[[.178, 129, -54], [.32, 160, -100], [.5, 69, -50], [.73, 97, -23]],
    [[.22, 83, -62], [.38, 35, -25], [.6, 138, -31], [.78, 103, -14]]],
};

function ease(t: number) {
  const u = Math.min(1, Math.max(0, t));
  return u * u * (3 - 2 * u);
}

export function fallPose(name: Member, seconds: number, slip = false, loose = -1) {
  const single = name === "kenny";
  const time = seconds - releaseTime(slip, single);
  const lead = slip ? loose : name === "jen" || name === "dylan" ? 1 : 0;
  const style = name === "medical-director" ? "kalista" : name;
  function arm(side: 0 | 1) {
    const first = side === lead && !single;
    const sign = side ? 1 : -1;
    const elapsed = first ? slip ? seconds : time + .105 : time;
    const hold = 1 - ease(elapsed / .046);
    // A phone slip leaves the first hand free while the other stays on the wire.
    // Blend into that person's gesture from the exact final dangling pose.
    const swing = first && slip ? ease(seconds / .13) * (60 + 24 * Math.sin(Math.min(0, time) * 19)) : 0;
    const clock = first && !slip ? elapsed : time;
    let last = 0, upper = swing, bend = -swing * .55;
    for (const [at, turn, fold] of gestures[style][side]) {
      if (clock < at) {
        const u = ease((clock - last) / (at - last));
        upper += (turn - upper) * u;
        bend += (fold - bend) * u;
        break;
      }
      last = at; upper = turn; bend = fold;
    }
    return { hold, angle: sign * upper, bend: sign * bend };
  }
  const roll = { kenny: -6, gabby: 8, kalista: -13, braeden: 6, dylan: -10, jen: 12 }[style];
  const sway = roll * ease(time / .14) * Math.cos((time - .11) * (style === "dylan" ? 15 : 9)) * Math.exp(-Math.max(0, time - .2) * 3.2);
  const kicks = single ? 1 - ease((time - .48) / .41) : style === "gabby" ? .38 : style === "braeden" ? .62 : 1;
  return { left: arm(0), right: arm(1), sway, time, kicks: seconds < (slip ? 0 : .41) ? 0 : kicks };
}
