import Image from "next/image";
import styles from "./ParkedStill.module.css";

// Reduced motion, data saver or a low-power device: a still picture instead of the drive-by: the
// police rescue, or Santa with his naughty list (it varies by page).
const PARKED_STILLS = [
  { src: "/images/winter/kit/police-truck/police-tow-reference.webp", width: 1280, height: 310 },
  { src: "/images/winter/kit/santa-naughty-list/naughty_list_reaction.png", width: 680, height: 340 },
] as const;

export default function ParkedStill({ pathname }: { pathname: string }) {
  let hash = 0;
  for (const c of pathname) hash = (hash * 31 + c.charCodeAt(0)) >>> 0;
  const art = PARKED_STILLS[hash % PARKED_STILLS.length];
  return (
    <div aria-hidden="true" className={styles.parked}>
      <Image className={styles.parkedArt} src={art.src} alt="" width={art.width} height={art.height} unoptimized loading="lazy" draggable={false} />
    </div>
  );
}
