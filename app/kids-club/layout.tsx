import type { Metadata } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import ClubNav from "@/components/kids/ClubNav";
import { PARTNER_LINKS } from "@/lib/kids/activities";
import "./kids-club.css";

const body = localFont({ src: "./nunito.woff2", weight: "200 1000", variable: "--club-body", display: "swap" });
const display = localFont({ src: "./lilita.woff2", weight: "400", display: "swap", variable: "--club-title" });

export const metadata: Metadata = {
  title: "Kids Club",
  description: "Join Patch and Millstadt EMS for 68 games and puzzles, family safety missions and printable ambulance coloring pages.",
};

export default function KidsClubLayout({ children }: { children: React.ReactNode }) {
  return (
    <div data-kc className={body.className + " " + body.variable + " " + display.variable}>
      <a className="mems-skip" href="#club-content">Skip to Kids Club</a>
      <ClubNav />
      <div id="club-content" tabIndex={-1}>{children}</div>
      <footer className="club-footer">
        <div className="club-wrap">
          <details>
            <summary>For grown-ups <ChevronDown aria-hidden /></summary>
            <p>Start with First puzzles for counting, matching and sorting. Try Puzzle quest for memory and planning games. Each of the nine game sets earns a printable certificate.</p>
            <p>Play along and ask your child what they would do next. Practice calls are pretend. This site cannot send help. In a real emergency, call 911.</p>
            <p>Game stars stay in this browser tab. Kids don’t need to sign in or type in a name or address.</p>
            <div>
              <Link href="/kids-club/grown-ups">Play tips and research</Link>
              <Link href="/kids-club/printables/911-call-guide">Family 911 guide</Link>
              <Link href="/community-education">Station visits</Link>
              {PARTNER_LINKS.map(link => (
                <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">
                  {link.name} <ArrowUpRight size={17} aria-hidden /><span className="sr-only"> (new tab)</span>
                </a>
              ))}
            </div>
          </details>
          <div className="club-foot-links">
            <Link href="/">Millstadt Ambulance Service</Link>
            <Link href="/contact">Find the station</Link>
            <Link href="/privacy">Privacy</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
