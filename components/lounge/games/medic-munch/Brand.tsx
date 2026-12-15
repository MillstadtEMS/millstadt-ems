import { agency, logo } from "@/lib/lounge/games/medic-munch/copy";
import styles from "./game.module.css";

// Use the supplied transparent mark verbatim. Crop only the blank margin with CSS.
export default function Brand() {
  return <span className={styles.brand}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img alt={agency} src={logo} width={96} height={96} loading="eager" draggable={false} />
  </span>;
}
