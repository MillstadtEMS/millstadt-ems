import Image from "next/image";
import styles from "./Crest.module.css";

/** Reserve space in the chrome. Never overlay an ECG channel or paper. */
export default function Crest() {
  return <Image className={styles.crest} src="/images/millstadt-ems/logo.png"
    alt="Millstadt EMS" width={1417} height={1417} unoptimized loading="eager"/>;
}
