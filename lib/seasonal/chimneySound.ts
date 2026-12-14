// Original, opt-in foley for the short. The animation advances cues, so a
// hidden tab, pause or replay never leaves an independent soundtrack running.
export function playCue(context: AudioContext, cue: string) {
  const tone = (offset: number, hz: number, to: number, duration: number, level: number, type: OscillatorType = "sine") => {
    const at = context.currentTime + offset;
    const voice = context.createOscillator();
    const volume = context.createGain();
    voice.type = type;
    voice.frequency.setValueAtTime(hz, at);
    voice.frequency.exponentialRampToValueAtTime(to, at + duration * .84);
    volume.gain.setValueAtTime(0, at);
    volume.gain.linearRampToValueAtTime(level, at + .008);
    volume.gain.exponentialRampToValueAtTime(.0001, at + duration);
    voice.connect(volume).connect(context.destination);
    voice.start(at);
    voice.stop(at + duration + .01);
    voice.onended = () => { voice.disconnect(); volume.disconnect(); };
  };
  function chime(notes: number[]) {
    notes.forEach((note, i) => {
      tone(i * .117, note, note, .52, .06);
      tone(i * .117, note * 2.01, note * 2, .2, .016);
    });
  }
  switch (cue) {
    case "start": chime([523, 659, 784]); break;
    case "jam": tone(0, 265, 108, .4, .07, "triangle"); break;
    case "hn1": case "hn2":
      tone(0, 164, cue === "hn1" ? 293 : 440, .65, .06, "triangle"); break;
    case "pop": tone(0, 270, 1180, .13, .13); break;
    case "landing": tone(0, 174, 44, .35, .19, "triangle"); break;
    case "cookie": tone(0, 645, 315, .12, .09); break;
    case "crunch":
      for (let i = 0; i < 9; i++) tone(.018 * i, 1100 + (i % 4) * 330, 210, .045, .024, "triangle");
      break;
    case "house": chime([392, 523]); break;
    case "beep": chime([784, 988, 1175]); break;
    case "end": chime([784, 659, 587, 523]); break;
  }
}
