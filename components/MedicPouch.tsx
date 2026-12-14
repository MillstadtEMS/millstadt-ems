type Pouch = { x: number; y: number; width: number; angle?: number };

/** A soft-sided first aid pouch. The anchor is its centre, in the underlying artwork's pixels. */
export function MedicPouch({ x, y, width, angle = 0 }: Pouch) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${width / 64})`} pointerEvents="none" aria-hidden="true">
      <rect x="-29" y="-27" width="63" height="62" rx="10" fill="#020a18" opacity=".55" />
      <rect x="-31" y="-30" width="62" height="61" rx="9" fill="#103b67" stroke="#061a31" strokeWidth="3" />
      <rect x="-29" y="-28" width="51" height="55" rx="7" fill="#1463a1" />
      <path fill="#368bc5" d="M-23-28h38q7 0 7 7v4h-51v-5q0-6 6-6Z" />
      <path fill="#072e55" d="M-29-18h51l8-4v6l-8 4h-51Z" />
      <path fill="#f8d649" d="M-30-13h52v8h-52Z" />
      <path fill="#cf9827" d="m22-13 8-4v8l-8 4Z" />
      <path fill="#fff" d="M-9-3H1v8h8v10H1v8H-9v-8h-8V5h8Z" />
      <path d="M-21-25h34m13 15v19" stroke="#afdbed" strokeLinecap="round" strokeWidth="2" />
    </g>
  );
}
