"use client";

import Link from "next/link";
import { Award, Check, ChevronRight, Clock3, Printer, Star, X } from "lucide-react";
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import {
  ACTIVITY_TAGS, AGE_TRACKS, COLORING_PAGES, KIDS_ACTIVITIES, MONTHLY_FEATURED_SLUGS,
  MONTH_NAMES, type KidsActivity, type KidsAgeTrack,
} from "@/lib/kids/activities";
import MissionArt from "./MissionArt";
import s from "./missions.module.css";

const ages = ["All", ...AGE_TRACKS] as const;

function badgeUrl(activity: KidsActivity) {
  return "/kids-club/badge/" + activity.badge.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function Sheet({ children, close }: { children: ReactNode; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      className={s.sheet}
      aria-labelledby="mission-name"
      ref={ref}
      onCancel={event => { event.preventDefault(); close(); }}
      onClick={event => { if (event.target === event.currentTarget) close(); }}
    >
      <div className={s.paper}>
        <button className={s.close} aria-label="Back to missions" onClick={close}><X /></button>
        {children}
      </div>
    </dialog>
  );
}

function Checklist({ mission, done, update }: {
  mission: KidsActivity;
  done: number[];
  update: (steps: number[]) => void;
}) {
  const won = done.length === mission.steps.length;
  const prize = useRef<HTMLDivElement>(null);
  function checkStep(index: number) {
    const next = done.includes(index) ? done.filter(step => step !== index) : [...done, index];
    update(next);
    if (next.length === mission.steps.length) {
      requestAnimationFrame(() => prize.current?.scrollIntoView({ block: "nearest", behavior: "instant" }));
    }
  }
  return (
    <>
      <div className={s.sheetHead} data-accent={mission.accent}>
        <MissionArt id={mission.id} />
        <div>
          <small>{mission.ageTrack} · {mission.time}</small>
          <h2 id="mission-name">{mission.title}</h2>
        </div>
      </div>
      <p className={s.summary}>{mission.summary}</p>
      <p className={s.supplies}>{mission.supplies.length ? <><b>You’ll need </b>{mission.supplies.map(item => item.toLowerCase()).join(" · ")}</> : "No supplies needed."}</p>
      <div className={s.checkHead}>
        <strong>{mission.replies ? "Tap to check your guess" : "Check off each step"}</strong>
        <span role="status">{done.length} of {mission.steps.length}</span>
      </div>
      <ol className={s.steps}>
        {mission.steps.map((step, index) => (
          <li key={step}>
            <button aria-pressed={done.includes(index)} onClick={() => checkStep(index)}>
              <span>{done.includes(index) ? <Check size={20} strokeWidth={3} /> : index + 1}</span>
              <span className={s.clue}>
                {step}
                {done.includes(index) && mission.replies?.[index] && <b>{mission.replies[index]}</b>}
              </span>
            </button>
          </li>
        ))}
      </ol>
      <p className={s.note}><b>Grown-up tip</b> {mission.safetyNote}</p>
      <div className={s.prize} data-earned={won} ref={prize}>
        <Award size={34} strokeWidth={2.5} aria-hidden />
        <div role="status">
          <small>{won ? "You earned a badge!" : "Your badge goal"}</small>
          <strong>{mission.badge}</strong>
        </div>
        {won && <Link className="club-btn" target="_blank" rel="noopener" href={badgeUrl(mission)}>
          <Printer size={17} /> Open certificate
        </Link>}
      </div>
      {mission.printable && <a className={s.extra} href={mission.printable.href} target="_blank" rel="noopener noreferrer">
        <Printer size={18} /> {mission.printable.label} (PDF)
      </a>}
    </>
  );
}

export default function MissionBoard({ month }: { month: number }) {
  const [age, setAge] = useState<"All" | KidsAgeTrack>("All");
  const [topic, setTopic] = useState("All");
  const [progress, setProgress] = useState<Record<string, number[]>>({});
  const [hash, setHash] = useState("");
  const opener = useRef<HTMLAnchorElement | null>(null);

  // Old bookmarks and the browser's back/forward buttons should open the right mission.
  useEffect(() => {
    const readHash = () => setHash(location.hash.slice(1));
    readHash();
    window.addEventListener("hashchange", readHash);
    return () => window.removeEventListener("hashchange", readHash);
  }, []);
  function rememberOpen(event: MouseEvent<HTMLAnchorElement>) {
    opener.current = event.currentTarget;
  }
  function close() {
    if (opener.current) window.history.back();
    else window.location.replace("#missions");
  }
  const mission = KIDS_ACTIVITIES.find(item => item.slug === hash);
  useEffect(() => {
    if (!mission && hash !== "badges" && opener.current) {
      opener.current.focus({ preventScroll: true });
    }
  }, [hash, mission]);
  const featured = KIDS_ACTIVITIES.find(item => item.slug === MONTHLY_FEATURED_SLUGS[month]) ?? KIDS_ACTIVITIES[0];
  const ageMatches = KIDS_ACTIVITIES.filter(item => age === "All" || item.ageTrack === age);
  const filtered = ageMatches.filter(item => topic === "All" || item.tags.includes(topic));
  const earned = (item: KidsActivity) => progress[item.slug]?.length === item.steps.length;
  const count = KIDS_ACTIVITIES.filter(earned).length;

  return (
    <div className={s.page}>
      <section className={s.intro} id="featured">
        <div className={`club-wrap ${s.banner}`}>
          <div>
            <h1 className="club-heading">Family missions</h1>
            <p>Choose a mission with a grown-up. Check off four steps to earn a badge!</p>
            <a className={s.badges} href="#badges" aria-haspopup="dialog" onClick={rememberOpen}><Award /> {count} of {KIDS_ACTIVITIES.length} badges <ChevronRight size={18} /></a>
          </div>
          <a className={s.feature} href={`#${featured.slug}`} aria-haspopup="dialog" onClick={rememberOpen}>
            <MissionArt id={featured.id} />
            <div>
              <small><Star size={16} fill="#ffd638" /> {MONTH_NAMES[month]} pick</small>
              <h2>{featured.title}</h2>
              <span>{featured.ageTrack} · {featured.time}</span>
              <strong>{earned(featured) ? "See your badge" : "Open mission"} <ChevronRight size={19} /></strong>
            </div>
          </a>
        </div>
      </section>
      <section className={`club-wrap ${s.board}`} id="missions" aria-label="Browse missions">
        <div className={s.controls}>
          <div role="group" aria-label="Filter by age" className={s.ages}>
            {ages.map(option => (
              <button key={option} aria-pressed={age === option} onClick={() => {
                setAge(option);
                if (!KIDS_ACTIVITIES.some(item => (option === "All" || item.ageTrack === option) && item.tags.includes(topic))) setTopic("All");
              }}>
                {option === "All" ? "All ages" : option}
              </button>
            ))}
          </div>
          <span role="status">{filtered.length} mission{filtered.length !== 1 ? "s" : ""}</span>
          <select aria-label="Filter by theme" value={topic} onChange={event => setTopic(event.target.value)}>
            <option value="All">All themes</option>
            {ACTIVITY_TAGS.filter(tag => ageMatches.some(item => item.tags.includes(tag))).map(tag => <option key={tag}>{tag}</option>)}
          </select>
        </div>
        <ul className={s.cards}>
          {filtered.map(item => (
            <li key={item.slug}>
              <a className={s.card} href={`#${item.slug}`} data-accent={item.accent} aria-haspopup="dialog" onClick={rememberOpen}>
                <MissionArt id={item.id} />
                <div>
                  <small>{item.ageTrack} <Clock3 size={14} /> {item.time}</small>
                  <h2>{item.title}</h2>
                  {earned(item) ? <span className={s.done}><Check size={16} strokeWidth={3} /> Badge earned</span> :
                    progress[item.slug]?.length ? <span>{progress[item.slug].length} of {item.steps.length} steps</span> : null}
                </div>
                <ChevronRight size={20} strokeWidth={3} />
              </a>
            </li>
          ))}
        </ul>
        <div className={s.bottom} id="coloring-pages">
          <div>
            <h2>For grown-ups</h2>
            <p>Read each step together. Progress lasts while this page is open. You can print a certificate anytime, even after a paper activity.</p>
          </div>
          <a className="club-btn" href="#badges" aria-haspopup="dialog" onClick={rememberOpen}><Award /> All certificates</a>
          <Link className={s.extra} href="/kids-club/printables"><Printer /> {COLORING_PAGES.length} coloring pages</Link>
        </div>
      </section>
      {mission && <Sheet key={mission.slug} close={close}>
        <Checklist mission={mission} done={progress[mission.slug] ?? []} update={steps => setProgress(prev => ({...prev, [mission.slug]: steps}))} />
      </Sheet>}
      {hash === "badges" && <Sheet close={close}>
        <h2 id="mission-name" className={s.allBadges}>Mission certificates</h2>
        <p className={s.summary}>Finished a mission? Pick your badge and print it with a grown-up.</p>
        <ul className={s.badgeList}>
          {KIDS_ACTIVITIES.map(item => <li key={item.slug}>
            <Link target="_blank" rel="noopener" prefetch={false} href={badgeUrl(item)}>
              {earned(item) ? <Award fill="#ffd638" aria-label="Badge earned" /> : <Printer />}
              <span><strong>{item.badge}</strong>{item.title}</span>
              <ChevronRight />
            </Link>
          </li>)}
        </ul>
      </Sheet>}
    </div>
  );
}
