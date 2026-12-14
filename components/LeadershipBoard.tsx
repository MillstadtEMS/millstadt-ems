"use client";

import Image from "next/image";
import { lazy, Suspense } from "react";
import { useWinterTheme } from "@/lib/seasonal/useWinterTheme";
import styles from "./LeadershipBoard.module.css";

const Garland = lazy(() => import("./WinterLeadershipBoard").then(module => ({ default: module.Garland })));
const HollySprig = lazy(() => import("./WinterLeadershipBoard").then(module => ({ default: module.HollySprig })));

type BoardMember = { id: string; name: string; office: string };

// Order of office, as published by the board.
const BOARD: BoardMember[] = [
  { id: "joe-wagner", name: "Joe Wagner", office: "President" },
  { id: "phil-acker", name: "Phil Acker", office: "Vice President" },
  { id: "jeannine-kochman", name: "Jeannine Kochman", office: "Secretary" },
  { id: "suzanne-alberter", name: "Suzanne Alberter", office: "Treasurer" },
  { id: "linda-lehr", name: "Linda Lehr", office: "Board Member" },
  { id: "michael-kempf", name: "Michael Kempf", office: "Board Member" },
];

function BoardPortrait({ member, winter }: { member: BoardMember; winter: boolean }) {
  const src = winter
    ? `/images/winter/leadership/board/${member.id}.webp`
    : `/images/leadership/board/${member.id}.webp`;
  return (
    <Image
      key={src}
      src={src}
      alt={winter ? `${member.name} in a Santa hat and coat` : `Portrait of ${member.name}`}
      fill
      sizes="(min-width: 1440px) 380px, (min-width: 1024px) 30vw, (min-width: 640px) 31vw, 46vw"
      className={styles.photoImg}
    />
  );
}

export default function LeadershipBoard({ initialWinter }: { initialWinter: boolean }) {
  const winter = useWinterTheme(initialWinter);

  return (
    <section
      id="board-of-directors"
      aria-labelledby="board-of-directors-title"
      className={`bg-[#040d1a] ${styles.section}`}
    >
      <div className="wrap">
        <header className={styles.head}>
          <p className={styles.eyebrow}>
            <span aria-hidden="true" />
            Millstadt Ambulance Service
          </p>
          <h2 id="board-of-directors-title" className={styles.title}>
            Board of Directors
          </h2>
          <p className={styles.lede}>
            The officers and members who govern the ambulance service and oversee its EMS administration.
          </p>
        </header>

        <div className={styles.stage}>
          {winter && <Suspense fallback={null}><Garland /></Suspense>}

          <ol className={styles.grid}>
            {BOARD.map((member) => (
              <li key={member.id} className={styles.card}>
                <figure className={styles.figure}>
                  <div className={styles.frame} data-board-frame="">
                    <div className={styles.photo} data-snow-fighter={winter ? `board-${member.id}` : undefined}
                      data-snow-role={winter ? "target" : undefined}>
                      <BoardPortrait member={member} winter={winter} />
                      <span className={styles.sheen} aria-hidden="true" />
                    </div>
                    {winter && <Suspense fallback={null}><HollySprig /></Suspense>}
                  </div>
                  <figcaption className={styles.caption}>
                    <span className={styles.name}>{member.name}</span>
                    <span className={styles.office}>{member.office}</span>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ol>
        </div>

      </div>
    </section>
  );
}
