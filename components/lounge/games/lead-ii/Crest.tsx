import Image from "next/image";
import styles from "./Crest.module.css";

/** Reserve space in the chrome. Never overlay an ECG channel or paper. */
export default function Crest() {
  return <Image className={styles.crest} src="/lounge/games/lead-ii/app-512.png"
    alt="Ten Eight" width={512} height={512} unoptimized loading="eager"/>;
}
