"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  Ambulance, ArrowRight, Award, Compass, Dices, Gamepad2, Map, PencilLine, Play, Puzzle, RotateCcw,
  Sparkles, Star, Volume2, VolumeX, X,
} from "lucide-react";
import { badgeSlug, collectionFor, collections, games, readStars, scoreFor, type Collection, type Game, type GameId } from "@/lib/kids/games";
import { Blocks, Calculator, Brain, Stethoscope, Route, BookOpen } from "lucide-react";
import ClubLandscape from "./ClubLandscape";

const loading = () => <div className="club-loading" role="status">Getting the game ready…</div>;
const townBoards = {
  math: dynamic(() => import("./town/math"), { loading }),
  think: dynamic(() => import("./town/think"), { loading }),
  clinic: dynamic(() => import("./town/clinic"), { loading }),
  words: dynamic(() => import("./town/words"), { loading }),
  maps: dynamic(() => import("./town/maps"), { loading }),
  build: dynamic(() => import("./town/build"), { loading }),
  team: dynamic(() => import("./town/team"), { loading }),
};
const boards = {
  shadow: dynamic(() => import("./puzzles/ShadowMatch"), { loading }),
  odd: dynamic(() => import("./puzzles/OddOneOut"), { loading }),
  count: dynamic(() => import("./puzzles/CountCrew"), { loading }),
  patterns: dynamic(() => import("./puzzles/PatternParade"), { loading }),
  size: dynamic(() => import("./puzzles/SizeLine"), { loading }),
  snacks: dynamic(() => import("./puzzles/SnackShare"), { loading }),
  maze: dynamic(() => import("./puzzles/PuppyMaze"), { loading }),
  picture: dynamic(() => import("./puzzles/PicturePuzzle"), { loading }),
  missing: dynamic(() => import("./puzzles/WhatsMissing"), { loading }),
  twist: dynamic(() => import("./puzzles/FlipTiles"), { loading }),
  copy: dynamic(() => import("./puzzles/CopyCat"), { loading }),
  route: dynamic(() => import("./puzzles/RescueCode"), { loading }),
  roads: dynamic(() => import("./RescueRoads"), { loading }),
  pack: dynamic(() => import("./AmbulanceExplorer"), { loading }),
  pairs: dynamic(() => import("./GearMatch"), { loading }),
  paint: dynamic(() => import("./PaintRig"), { loading }),
  call: dynamic(() => import("./Call911Story"), { loading }),
  choices: dynamic(() => import("./EmergencyDecisionLab"), { loading }),
};
const storageKey = "millstadt:kids-club:stars:v1";

function ClubHero() {
  return (
    <section className="club-sky">
      <ClubLandscape />
      <div className="club-wrap">
        <div className="club-logo">
          <div className="club-flag"><Star size={15} fill="currentColor" aria-hidden /> Millstadt EMS <Star size={15} fill="currentColor" aria-hidden /></div>
          <h1><span>Kids</span> <span>Club</span></h1>
          <p>I’m Patch! Let’s get 3935 rolling.</p>
          <a className="club-btn" href="#roads" aria-haspopup="dialog"><Play size={23} fill="currentColor" aria-hidden /> Play Rescue Roads</a>
        </div>
        <div className="club-crew">
          <Image src="/kids-club/rescue-crew.webp" width={1536} height={1024} alt="Patch the rescue pup waves beside Millstadt ambulance 3935." sizes="(max-width: 660px) 84vw, (max-width: 1200px) 48vw, 550px" preload />
          <Sparkles size={40} aria-hidden />
          <Star size={32} aria-hidden />
        </div>
      </div>
    </section>
  );
}

const groupIcons = { first: Puzzle, quest: Map, crew: Ambulance, clinic: Stethoscope, maps: Route, math: Calculator, words: BookOpen, build: Blocks, think: Brain };

function awardLink(group: Collection) {
  return "/kids-club/badge/" + badgeSlug(group.award);
}

function StarMeter({ score, group }: { score: number; group: Collection }) {
  const games = group.games;
  return (
    <div className="club-meter" role="img" aria-label={score + " of " + games.length + " game stars earned"}>
      <div aria-hidden>
        {games.map((game, i) => <Star key={game.id} size={22} strokeWidth={2.5} fill={score > i ? "#ffce25" : "#d9e5f3"} />)}
      </div>
      <strong>{score}/{games.length} <span>stars</span></strong>
    </div>
  );
}

// The game uses only short, locally synthesized cues. Unlock on a user gesture.
function useChime() {
  const context = useRef<AudioContext | null>(null);
  const [sound, setSound] = useState(false);
  useEffect(() => () => { void context.current?.close(); }, []);

  function play(notes: number[]) {
    try {
      const audio = context.current ??= new AudioContext();
      if (audio.state === "suspended") void audio.resume().catch(() => {});
      notes.forEach((frequency, index) => {
        const osc = audio.createOscillator();
        const gain = audio.createGain();
        const start = audio.currentTime + index * .095;
        osc.type = "sine";
        osc.frequency.value = frequency;
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(.075, start + .015);
        gain.gain.exponentialRampToValueAtTime(.0001, start + .32);
        osc.connect(gain).connect(audio.destination);
        osc.start(start);
        osc.stop(start + .34);
      });
    } catch { /* Play stays available without Web Audio. */ }
  }
  return {
    sound,
    toggle() { if (!sound) play([523, 784]); setSound(!sound); },
    win() { if (sound) play([523, 659, 784, 1047]); },
    tap() { if (sound) play([568]); },
  };
}

function GameWindow({ game, score, close, earn }: {
  game: Game;
  score: number;
  close: () => void;
  earn: () => void;
}) {
  const panel = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const [round, setRound] = useState(0);
  const [win, setWin] = useState(0);
  const [confirm, setConfirm] = useState(false);
  const chime = useChime();
  const Board = game.id in boards ? boards[game.id as keyof typeof boards] : null;
  const TownBoard = townBoards[game.id.split("-")[0] as keyof typeof townBoards];
  const group = collectionFor(game);

  useEffect(() => {
    const dialog = panel.current!;
    dialog.showModal();
    title.current?.focus({ preventScroll: true });
    return () => dialog.close();
  }, []);

  function replay() {
    setConfirm(false);
    setWin(0);
    setRound(r => r + 1);
    panel.current?.scrollTo({ top: 0 });
    title.current?.focus({ preventScroll: true });
  }

  function finish() {
    earn();
    setWin(n => n + 1);
    chime.win();
  }

  return (
    <dialog className="club-game" aria-labelledby="club-game-name" ref={panel}
      onCancel={event => { event.preventDefault(); if (confirm) setConfirm(false); else close(); }}>
      <div className="club-tools">
        <button type="button" aria-label="Close game" onClick={close}><X aria-hidden strokeWidth={3} /></button>
        <h2 tabIndex={-1} ref={title} id="club-game-name">{game.title}</h2>
        <button type="button" aria-label="Game sounds" aria-pressed={chime.sound} onClick={chime.toggle}>
          {chime.sound ? <Volume2 aria-hidden /> : <VolumeX aria-hidden />}
        </button>
        <button type="button" aria-label="Restart game" aria-expanded={confirm} onClick={() => setConfirm(!confirm)}>
          <RotateCcw aria-hidden />
        </button>
      </div>
      {confirm && <div className="club-restart" role="group" aria-label="Restart this game?">
        <strong>Start over?</strong>
        <button type="button" onClick={() => setConfirm(false)}>Keep playing</button>
        <button type="button" onClick={replay}>Start over</button>
      </div>}
      <div className="club-board" inert={confirm} onClickCapture={event => {
        if ((event.target as Element).closest("button:not(:disabled):not([aria-disabled=true]),[role=button]")) chime.tap();
      }}>
        {Board ? <Board key={round} onWin={finish} onResume={() => setWin(0)} /> : <TownBoard id={game.id} key={round} onWin={finish} />}
      </div>
      {win > 0 && <>
        <div key={win} className="club-confetti" aria-hidden>
          {Array.from({ length: 26 }, (_, i) => <i key={i} style={{ left: ((i * 31) % 100) + "%", animationDelay: ((i * 7) % 11) * .045 + "s" }} />)}
        </div>
        <div className="club-result" role="status">
          <Star size={32} fill="#ffcf26" aria-hidden />
          <div><strong>{score === group.games.length ? "All " + group.games.length + " stars!" : "Star earned!"}</strong> {game.win}</div>
          {score === group.games.length && <Link href={awardLink(group)}>Get certificate</Link>}
          {game.id !== "paint" && <button type="button" onClick={replay}>Play again</button>}
          <button type="button" onClick={close}>More games <ArrowRight size={17} aria-hidden /></button>
        </div>
      </>}
    </dialog>
  );
}

export default function ClubArcade({ home = false }: { home?: boolean }) {
  const [current, setCurrent] = useState<Game>();
  const [active, select] = useState<Collection>(collections[0]);
  const [stars, setStars] = useState<GameId[]>([]);
  const Heading = home ? "h2" : "h1";
  const GroupTitle = home ? "h3" : "h2";
  const CardTitle = home ? "h4" : "h3";
  const opener = useRef<HTMLElement | null>(null);
  const openedHere = useRef(false);

  useEffect(() => {
    function syncGame() {
      const id = window.location.hash.slice(1);
      const game = games.find(item => item.id === id);
      const group = collections.find(g => g.id === id);
      select(game ? collectionFor(game) : group ?? collections[0]);
      if (game) opener.current = document.activeElement as HTMLElement | null;
      setCurrent(game);
    }
    function changed() {
      openedHere.current = true;
      syncGame();
    }
    syncGame();
    try { setStars(readStars(sessionStorage.getItem(storageKey))); } catch { /* Private tab */ }
    window.addEventListener("hashchange", changed);
    return () => window.removeEventListener("hashchange", changed);
  }, []);

  function close() {
    if (openedHere.current) window.history.back();
    else {
      window.history.replaceState(null, "", "#" + active.id);
      setCurrent(undefined);
    }
    requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }));
  }

  function earn(id: GameId) {
    if (stars.includes(id)) return;
    const next = [...stars, id];
    setStars(next);
    try { sessionStorage.setItem(storageKey, next.join(",")); } catch { /* In-memory stars still work. */ }
  }

  function surprise() {
    const unfinished = games.filter(game => !stars.includes(game.id));
    const pool = unfinished.length ? unfinished : games;
    window.location.hash = pool[Math.floor(Math.random() * pool.length)].id;
  }

  return (
    <>
      {home && <ClubHero />}
      <section className="club-arcade club-wrap" aria-labelledby="club-arcade-title">
        <div className="club-games-heading">
          <Heading tabIndex={-1} id="club-arcade-title"><Gamepad2 size={40} aria-hidden />{home ? "Pick a game" : "Kids Club games"}</Heading>
          <button type="button" className="club-surprise" onClick={surprise} aria-haspopup="dialog"><Dices size={22} aria-hidden /> Surprise me</button>
        </div>
        <nav className="club-shortcuts" aria-label="Jump to games">
          {collections.map(group => {
            const Icon = groupIcons[group.id];
            return <a key={group.id} href={"#" + group.id} aria-current={group.id === active.id ? "true" : undefined}>
              <Icon aria-hidden size={28} strokeWidth={2.4} /><span>{group.title}</span>
              {scoreFor(group,stars) === group.games.length && <Award className="club-earned" size={22} aria-label="Certificate earned" />}
            </a>;
          })}
        </nav>
        <div className="club-shelf">
          {collections.map(group => <span className="club-anchor" aria-hidden key={group.id} id={group.id} />)}
        {collections.map(group => {
          const score = scoreFor(group, stars);
          return (
            <section hidden={active.id !== group.id} key={group.id} className="club-group" data-collection={group.id} aria-labelledby={group.id + "-title"}>
              <div className="club-group-heading">
                <GroupTitle id={group.id + "-title"}>{group.title}</GroupTitle>
                <StarMeter score={score} group={group} />
              </div>
              {score === group.games.length
                ? <Link className="club-btn club-award" href={awardLink(group)}><Award aria-hidden /> Get your {group.award} certificate</Link>
                : <p className="club-prize">Earn all {group.games.length} stars for your <strong>{group.award}</strong> certificate.</p>}
              <div className="club-games">
                {group.games.map((game, index) => (
                  <a key={game.id} href={"#" + game.id} className="club-cover" data-game={game.id} aria-haspopup="dialog">
                    <div className="club-cover-art" data-index={group.id === "clinic" ? index - 2 : index}>
                      {stars.includes(game.id) && <span><Star size={24} fill="#ffcf26" aria-hidden /><span className="sr-only">Star earned</span></span>}
                    </div>
                    <div className="club-cover-title">
                      <CardTitle>{game.title}</CardTitle>
                      <span><Play size={21} fill="currentColor" aria-hidden /></span>
                    </div>
                    <p>{game.goal}</p>
                    {"skill" in game && <small className="club-skill">{game.skill}</small>}
                  </a>
                ))}
              </div>
            </section>
          );
        })}
        </div>
        <a className="club-all" href="#club-arcade-title" onClick={event => {
          event.preventDefault();
          const heading = document.getElementById("club-arcade-title");
          heading?.scrollIntoView();
          heading?.focus({preventScroll:true});
        }}><Gamepad2 size={24} aria-hidden/> Pick another set</a>
      </section>
      <div className="club-wrap club-more">
        <Link href="/kids-club/activities"><Compass aria-hidden /><span>Family missions<small>Try 24 activities with a grown-up.</small></span><ArrowRight aria-hidden /></Link>
        <Link href="/kids-club/printables"><PencilLine aria-hidden /><span>Coloring pages<small>Pick a picture to print at home.</small></span><ArrowRight aria-hidden /></Link>
      </div>
      {current && <GameWindow key={current.id} game={current} score={scoreFor(collectionFor(current), stars)} close={close} earn={() => earn(current.id)} />}
    </>
  );
}
