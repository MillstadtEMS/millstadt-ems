"use client";

import WinterMusicPlayer from "./WinterMusicPlayer";
import WinterPullStation from "./WinterPullStation";
import styles from "./WinterMusicPlayer.module.css";

export default function WinterLivingRoom() {
  return (
    <div className={styles.stage}>
      <WinterMusicPlayer />
      <WinterPullStation />
    </div>
  );
}
