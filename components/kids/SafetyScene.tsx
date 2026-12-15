"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Circle, CircleCheck, Lightbulb, Sparkles, Square, Volume2 } from "lucide-react";
import type { deal } from "@/lib/kids/play";
import styles from "./SafetyScene.module.css";

export type Place = "park" | "field" | "bakery" | "bike" | "phone" | "home";
const ink = "#122957";
const tomato = "#ff6148";
const gold = "#ffce3b";
const teal = "#1cb58e";

export function Dispatcher() {
  return (
    <svg viewBox="0 0 96 96" aria-hidden stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="48" cy="48" r="46" fill={gold} />
      <path fill={ink} d="M16 57C7 47 11 36 18 31 15 18 28 5 40 9 50 0 66 6 69 15 84 13 92 31 83 42 89 51 82 66 73 65L26 68Z"/>
      <path d="M16 49C9 1 89 0 81 49" fill="none" stroke="#70deff" strokeWidth="5"/>
      <path fill="#3177e6" d="M18 83Q25 67 48 67T78 83Q48 106 18 83Z"/>
      <path fill="white" d="M34 70L45 87 49 76 55 87 65 70 48 67Z"/>
      <path fill="#b86b44" d="M40 64V71Q48 84 57 71V64"/>
      <path fill="#db9260" d="M22 42Q44 39 49 23 58 38 74 39V50C74 80 22 80 22 50Z"/>
      <path d="M32 42q4 -3 8 -1m15 0q4 -2 8 1M41 59q6 7 13 0" fill="none"/>
      <path d="M36 47v3m23 -3v3" strokeWidth="5" />
      <path d="M30 54h4m27 0h4" stroke="#fbaf82" strokeWidth="4" />
      <rect x="13" y="40" width="12" height="21" rx="6" fill="#70deff"/>
      <rect x="71" y="40" width="12" height="21" rx="6" fill="#70deff"/>
      <path d="M77 55Q76 67 61 65" fill="none"/>
      <rect x="53" y="62" width="10" height="6" rx="3" fill="#f4fdff" />
    </svg>
  );
}

function Tree({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="0" cy="-1" rx="24" ry="5" fill="#37895c" stroke="none" />
      <path d="M-6 0L-3 -47H3L6 0Z" fill="#c87943" />
      <path d="M2 -27C-37 -26 -45 -52 -28 -73C-26 -114 26 -119 28 -73C48 -50 34 -26 2 -27Z" fill={teal} />
      <path d="M-27 -60Q-19 -71 -17 -80Q-9 -103 8 -94" fill="none" stroke="#87ea94" strokeWidth="7"/>
      <path d="M0 -20V-54M0 -32L-12 -45M0 -40L10 -50" fill="none" />
    </g>
  );
}

function Slide() {
  return (
    <g>
      <ellipse cx="165" cy="140" rx="103" ry="11" fill="#288655" opacity=".6" stroke="none"/>
      <path d="M83 138L96 81M118 138L131 81M95 93h33M92 107h33M89 121h33" fill="none" strokeWidth="5"/>
      <rect x="87" y="51" width="8" height="86" rx="3" fill={gold}/>
      <rect x="143" y="51" width="8" height="86" rx="3" fill={gold}/>
      <path d="M118 32V9L147 14L118 22Z" fill={tomato}/>
      <path d="M72 55L119 23L165 55V61H72Z" fill="#346be4"/>
      <path d="M93 50L119 32L146 50" stroke="#7af0ff" strokeWidth="4" fill="none"/>
      <rect x="83" y="80" width="73" height="10" rx="4" fill={gold}/>
      <path d="M123 80H157C187 79 184 120 227 121H249Q263 123 259 137H211C164 137 175 91 143 91H123Z" fill={tomato}/>
      <path d="M142 85C192 83 163 133 249 129" fill="none" stroke="#ffb65a" strokeWidth="5"/>
      <path d="M72 139Q89 129 108 139" strokeWidth="5" fill="none"/>
      <path d="M186 146q-9 -17 -15 -10m15 10q2 -12 13 -12" stroke="#166850" fill="none"/>
    </g>
  );
}

function Ballpark() {
  return (
    <g>
      <path d="M-4 86H324V115H-4Z" fill="#217f71"/>
      <path d="M0 86H320" stroke={gold} strokeWidth="4"/>
      <path d="M12 34V112M308 34V112" strokeWidth="7"/>
      <path d="M12 34L48 43L12 52ZM308 34L272 43L308 52Z" fill={tomato}/>
      <path fill="#eba269" d="M40 172L161 112L282 172Z" />
      <path fill="#79c85f" d="M83 172L161 133L239 172Z"/>
      <path fill="white" d="M142 124L161 114L180 124L161 134Z"/>
      <rect x="87" y="29" width="146" height="69" rx="6" fill="#2256ac"/>
      <path d="M104 99V111M216 99V111" strokeWidth="8" />
      <path d="M89 61H231V34Q231 31 226 31H94Q89 31 89 36Z" fill={ink}/>
      <text x="160" y="53" textAnchor="middle" fontSize="21" fontWeight="900" fill="white" stroke="none">FIELD 2</text>
      <text x="160" y="89" textAnchor="middle" fontSize="27" fontWeight="900" fill={gold} stroke="none">3 – 2</text>
      <path d="M38 158L112 96" strokeWidth="14"/>
      <path d="M38 158L112 96" stroke="#ffc56f" strokeWidth="8"/>
      <path d="M98 108L112 96" stroke="white" strokeWidth="4"/>
      <g transform="translate(242 137) rotate(28)">
        <circle r="24" fill="white" />
        <path d="M-11 -20Q2 0 -11 20M11 -20Q-2 0 11 20" stroke={tomato} strokeDasharray="2 5" fill="none" strokeWidth="5"/>
      </g>
    </g>
  );
}

function Shop({ home }: { home: boolean }) {
  return (
    <g>
      <path d="M116 143H204L246 175H64Z" fill="#f5d79d" stroke="none" />
      <rect x="80" y="69" width="160" height="73" fill={home ? "#ffd17b" : "#ffe8bb"}/>
      {home ? (
        <>
          <path d="M69 72L160 23L251 72V82H69Z" fill={tomato}/>
          <circle cx="160" cy="58" r="13" fill="#c7eeff" />
          <path d="M148 58H172M160 46V70" />
        </>
      ) : (
        <>
          <rect x="87" y="35" width="146" height="43" rx="6" fill="#9b532f"/>
          <text x="160" y="59" fontSize="20" fontWeight="900" textAnchor="middle" fill="white" stroke="none">BAKERY</text>
          {Array.from({ length: 8 }, (_, index) => (
            <path key={index} d={`M${88+index*18} 67h18L${94+index*22} 85q-11 16 -22 0Z`} fill={index % 2 ? "white" : tomato}/>
          ))}
        </>
      )}
      <rect x="141" y="95" width="38" height="47" rx="4" fill={teal} />
      <circle cx="169" cy="120" r="3" fill={gold}/>
      {[92,192].map(x => (
        <g key={x} transform={`translate(${x} 96)`}>
          <rect width="36" height="30" rx="3" fill="#93ddff"/>
          <path d="M18 0v30M0 15h36M-2 31H38" strokeWidth="3" />
        </g>
      ))}
      <g className={styles.smoke}>
        <path d="M204 119C185 105 221 100 215 84Q200 57 237 48Q228 22 254 18Q270 -18 303 4C332 33 301 46 284 38Q286 65 264 65Q274 91 239 90Q250 110 204 119Z" fill="#8895b6"/>
        <path d="M238 79Q231 65 248 63M243 45Q243 28 262 29Q269 9 286 17" stroke="#d2dff1" strokeWidth="6" fill="none"/>
      </g>
    </g>
  );
}

function Bike() {
  return (
    <g transform="translate(0 6)">
      <ellipse cx="159" cy="135" rx="118" ry="10" fill="#288655" opacity=".6" stroke="none"/>
      {[93,224].map(x => (
        <g key={x} transform={`translate(${x} 99)`}>
          <circle r="38" fill="#e7fdff" strokeWidth="8" />
          <circle r="32" fill="none" stroke="#79cccc" />
          <path d="M-30 0H30M0 -30V30M-21 -21L21 21M-21 21L21 -21" stroke="#8dc0d4" />
          <circle r="5" fill={gold}/>
        </g>
      ))}
      <path d="M116 36L147 99H93L125 56L201 40L147 99M224 99L196 25H215" fill="none" strokeWidth="11"/>
      <path d="M116 36L147 99H93L125 56L201 40L147 99M224 99L196 25H215" fill="none" stroke={tomato} strokeWidth="5"/>
      <rect x="97" y="27" width="42" height="9" rx="4" fill="#286ef4"/>
      <path d="M210 25H226M147 99L165 116H177" fill="none" strokeWidth="7"/>
      <circle cx="147" cy="99" r="11" fill={gold}/>
      <circle cx="147" cy="99" r="3" fill={ink}/>
      <path d="M195 33L202 56H229L236 33Z" fill={gold}/>
      <path d="M206 39L208 50M215 39V50M224 39L222 50" />
    </g>
  );
}

function Phone() {
  return (
    <g transform="rotate(-10 160 85)">
      <rect x="119" y="14" width="82" height="145" rx="14" fill={ink} strokeWidth="4"/>
      <rect x="124" y="22" width="72" height="128" rx="10" fill="#5adceb"/>
      <path d="M144 22H176" strokeWidth="11"/>
      <path d="M149 142H171" strokeWidth="4" />
      <path d="M136 126L191 61V80L144 135Z" fill="white" opacity=".3" stroke="none"/>
      <path d="M137 61Q130 72 145 92T180 108Q188 106 186 98L175 91Q169 90 166 98 148 89 147 76L154 72Q157 68 148 56Q142 55 137 61Z" fill={gold}/>
      <path d="M165 60Q180 62 183 80M167 72Q171 73 171 78" fill="none" strokeWidth="4"/>
      <path d="M99 50L85 37M94 66H69M101 81L84 95M219 99L234 112M221 84H248M219 68L237 53" fill="none" strokeWidth="6"/>
    </g>
  );
}

// Signs and identifying details are repeated in the visible text for non-visual play.
export function SafetyScene({ place }: { place: Place }) {
  return (
    <svg className={styles.art} viewBox="0 0 320 170" aria-hidden stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <rect width="320" height="170" fill="#8ee5ff" stroke="none"/>
      <circle cx="52" cy="33" r="20" fill={gold} />
      <path d="M-10 64Q-5 41 16 44Q25 26 38 43Q53 38 64 64ZM213 42Q215 21 233 26Q247 0 264 23Q285 17 288 42Z" stroke="none" fill="white"/>
      <path d="M-10 122Q60 58 166 94T330 65V180H-10Z" fill="#44bb91" stroke="none"/>
      <path d="M-10 112Q80 100 162 113Q219 122 330 100V180H-10Z" fill="#89da6b" stroke="#187c62"/>
      <path d="M0 164Q167 134 320 157V170H0" fill="#72c65c" stroke="none"/>
      {place !== "field" && <><Tree x={24} y={133} scale={.78}/><Tree x={293} y={125} scale={.67}/></>}
      <path d="M13 156q-2 -6 -8 -7m8 7q3 -11 12 -9M290 147l-4 -7m4 7l8 -8" stroke="#238551"/>
      {place === "park" && <Slide />}
      {place === "field" && <Ballpark />}
      {(place === "home" || place === "bakery") && <Shop home={place === "home"} />}
      {place === "bike" && <Bike />}
      {place === "phone" && <Phone />}
    </svg>
  );
}

export type SafetyRound = {
  place: Place;
  scene: string;
  question: string;
  answer: string;
  others: [string, string];
  hint: string;
  why: string;
};

// Only offer read-aloud when the device has an English voice that works locally.
// No microphone, transcription or remote fallback. Stop speech on navigation.
function Listen({ text }: { text: string }) {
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
    const speech = new SpeechSynthesisUtterance(text.replaceAll("911", "nine one one"));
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
    <button type="button" className={styles.listen} onClick={speak}>
      {talking ? <Square size={16} aria-hidden fill="currentColor" /> : <Volume2 size={18} aria-hidden />}
      {talking ? "Stop" : "Listen"}
    </button>
  );
}

export function PlayRounds({ rounds, onWin, call = false }: {
  rounds: ReturnType<typeof deal<SafetyRound>>;
  onWin: () => void;
  call?: boolean;
}) {
  const [index, setIndex] = useState(0);
  const [tried, setTried] = useState<string[]>([]);
  const prompt = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const completed = useRef<HTMLDivElement>(null);
  const round = rounds[index];
  const correct = tried.includes(round.answer);
  const finished = correct && index === rounds.length - 1;
  const solved = index + (correct ? 1 : 0);

  useEffect(() => {
    if (finished) completed.current?.focus({ preventScroll: true });
    else if (correct) next.current?.focus({ preventScroll: true });
    else if (call || index > 0) prompt.current?.focus({ preventScroll: true });
  }, [call, index, correct, finished]);

  function choose(option: string) {
    if (correct || tried.includes(option)) return;
    setTried([...tried, option]);
    if (option === round.answer && index === rounds.length - 1) onWin();
  }

  const letters = ["A", "B", "C"];
  const narration = correct ? `${round.answer} ${round.why}` : [
    round.scene, round.question,
    ...(tried.length ? [round.hint] : []),
    ...round.options.map((option, i) => tried.includes(option) ? "" : `${letters[i]}. ${option}`),
  ].join(" ");

  return (
    <div className={styles.game} data-call={call || undefined}>
      <div className={styles.top}>
        <span>{call ? "Reply" : "Round"} {index + 1} of {rounds.length}</span>
        <div className={styles.progress} aria-label={`${solved} of ${rounds.length} complete`} role="img">
          {rounds.map((item, i) => i < solved
            ? <CircleCheck key={item.question + i} aria-hidden fill="#7ee6c0" strokeWidth={2.5}/>
            : <Circle key={item.question + i} aria-hidden fill={i === index ? gold : "#eef6fc"}
                color={i === index ? ink : "#718aa4"} strokeWidth={2.5}/>
          )}
        </div>
        <Listen text={`Pretend only. ${narration}`}/>
      </div>
      <div className={styles.board}>
        <div className={styles.picture}>
          <div className={styles.frame}>
            <SafetyScene key={round.place} place={round.place} />
          </div>
          <div className={styles.caption} aria-hidden>{round.scene}</div>
        </div>
        <div className={styles.turn}>
          <div className={call ? styles.dispatcher : styles.prompt} ref={prompt} tabIndex={-1}>
            {call && <Dispatcher />}
            <div>
              <span className={styles.sr}>{round.scene} </span>
              {call && <small>Dispatcher</small>}
              {round.question}
            </div>
          </div>
          {correct ? (
            <div className={styles.result} role="status" tabIndex={-1} ref={completed}>
              <div className={styles.response}><Check aria-hidden />{round.answer}</div>
              <div className={styles.why}>
                {finished && <strong><Sparkles aria-hidden size={19}/>{call ? "Practice complete!" : "Five safe choices!"}</strong>}
                {round.why}
              </div>
              {!finished && (
                <button type="button" ref={next} className={styles.next} onClick={() => {
                  setIndex(index + 1);
                  setTried([]);
                }}>
                  {call ? "Keep talking" : "Next round"} <ArrowRight aria-hidden size={21} />
                </button>
              )}
            </div>
          ) : (
            <>
              <div className={styles.options}>
                {round.options.map((option, i) => (
                  <button key={option} type="button" className={styles.option} aria-disabled={tried.includes(option)}
                    onClick={() => choose(option)}>
                    <span>{letters[i]}</span>{option}
                  </button>
                ))}
              </div>
              <div role="status" aria-atomic="true" className={styles.hint}>
                {tried.length > 0 && <><Lightbulb size={20} aria-hidden /> <span>{round.hint} Try again.</span></>}
              </div>
            </>
          )}
        </div>
      </div>
      <div className={styles.practice}>Pretend only. This game cannot call 911.</div>
    </div>
  );
}
