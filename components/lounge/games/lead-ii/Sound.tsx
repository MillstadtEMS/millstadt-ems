import { useSyncExternalStore } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { isMuted, setMuted } from "./MonitorAudio";

const event = "lead-ii-sound";
function subscribe(update: () => void) {
  window.addEventListener(event,update);
  return () => window.removeEventListener(event,update);
}

export default function Sound() {
  const muted = useSyncExternalStore(subscribe,isMuted,() => false);
  return <button aria-label={muted ? "Unmute" : "Mute"} onClick={() => {
    setMuted(!muted);
    window.dispatchEvent(new Event(event));
  }}>
    {muted ? <VolumeX size={20}/> : <Volume2 size={20}/>}
  </button>;
}
