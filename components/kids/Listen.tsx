"use client";

import { useState, useEffect, useRef } from "react";
import { Square, Volume2 } from "lucide-react";

// Only offer read-aloud when the device has an English voice that works locally.
// No microphone, transcription or remote fallback. Stop speech on navigation.
export default function Listen({ text, className }: { text: string; className: string }) {
  const [voice, setVoice] = useState<SpeechSynthesisVoice>();
  const [talking, setTalking] = useState(false);
  const current = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
    const synth = window.speechSynthesis;
    function loadVoices() {
      const available = synth.getVoices().filter(v => v.localService && /^en\b/i.test(v.lang));
      setVoice(available.find(v => v.lang === "en-US" && v.default) ?? available[0]);
    }
    loadVoices();
    synth.addEventListener("voiceschanged", loadVoices);
    return () => synth.removeEventListener("voiceschanged", loadVoices);
  }, []);

  useEffect(() => {
    setTalking(false);
    return () => {
      if (current.current) {
        current.current = null;
        window.speechSynthesis.cancel();
      }
    };
  }, [text]);

  if (!voice) return null;
  function speak() {
    if (current.current) {
      current.current = null;
      setTalking(false);
      window.speechSynthesis.cancel();
      return;
    }
    if (!voice) return;
    const speech = new SpeechSynthesisUtterance(text.replaceAll("911", "nine one one").replaceAll("3935", "thirty-nine thirty-five").replaceAll("EMS", "E M S"));
    speech.voice = voice;
    speech.lang = voice.lang;
    speech.rate = 0.92;
    speech.onend = speech.onerror = () => {
      if (current.current === speech) {
        current.current = null;
        setTalking(false);
      }
    };
    current.current = speech;
    setTalking(true);
    try {
      window.speechSynthesis.speak(speech);
    } catch {
      current.current = null;
      setTalking(false);
      setVoice(undefined);
    }
  }

  return (
    <button type="button" className={className} onClick={speak}>
      {talking ? <Square size={16} aria-hidden fill="currentColor" /> : <Volume2 size={18} aria-hidden />}
      {talking ? "Stop" : "Listen"}
    </button>
  );
}
