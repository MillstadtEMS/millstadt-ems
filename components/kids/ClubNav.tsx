"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Gamepad2, Compass, PencilLine } from "lucide-react";

const sections = [
  { href: "/kids-club/games", name: "Games", Icon: Gamepad2 },
  { href: "/kids-club/activities", name: "Missions", Icon: Compass },
  { href: "/kids-club/printables", name: "Coloring", Icon: PencilLine },
];

export default function ClubNav() {
  const here = usePathname();
  return (
    <nav className="club-bar" aria-label="Kids Club">
      <div className="club-wrap">
        <Link className="club-home" href="/kids-club" aria-label="Kids Club home">
          <Image src="/kids-club/kids-club-home.png" width="49" height="49" sizes="49px" alt="" />
          Kids Club
        </Link>
        <div className="club-tabs">
          {sections.map(({ href, name, Icon }) =>
            <Link key={href} href={href} aria-current={here === href ? "page" : undefined}>
              <Icon aria-hidden strokeWidth={2.5} size={22} />{name}
            </Link>
          )}
        </div>
        <Link className="club-back" href="/"><ArrowLeft aria-hidden size={18} /> Millstadt EMS</Link>
      </div>
    </nav>
  );
}
