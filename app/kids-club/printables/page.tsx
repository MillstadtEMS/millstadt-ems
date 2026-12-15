import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, FileText, Paintbrush, Printer, ZoomIn } from "lucide-react";
import { COLORING_PAGES } from "@/lib/kids/activities";
import s from "./coloring.module.css";

export const metadata: Metadata = {
  title: "Kids Club coloring pages",
  description: "Print Millstadt EMS coloring sheets or paint ambulance 3935 on screen.",
};

export default function KidsClubPrintablesPage() {
  return (
    <>
      <div className={s.banner}>
        <div className={"club-wrap " + s.intro}>
          <div>
            <h1 className="club-heading">Coloring pages</h1>
            <p>Pick a picture. Open the PDF with a grown-up and print it for your crayons.</p>
            <Link href="/kids-club/games#paint" className="club-btn"><Paintbrush aria-hidden /> Paint on screen</Link>
          </div>
          <div className={s.illustration} aria-hidden />
        </div>
      </div>
      <div className="club-wrap">
        <section className={s.gallery} aria-label="Printable coloring pages">
          {COLORING_PAGES.map(({ slug, title }) => {
            const file = "/kids-club/coloring/" + slug;
            const preview = slug === "kids-club-logo" ? "/kids-club/outline.png" : file + ".png";
            return (
              <article key={slug}>
                <a href={preview} target="_blank" rel="noopener noreferrer" aria-label={"View " + title + " full size in a new tab"}>
                  <Image src={preview} fill sizes="(min-width:1100px) 270px, (min-width:780px) 30vw, (min-width:380px) 44vw, 90vw" alt="" />
                  <ZoomIn aria-hidden />
                </a>
                <h2>{title}</h2>
                <a className="club-btn" href={file + ".pdf"} target="_blank" rel="noopener noreferrer" aria-label={"Print " + title + " (PDF, new tab)"}>
                  <Printer aria-hidden size={18} /> Print PDF
                </a>
              </article>
            );
          })}
        </section>
        <Link href="/kids-club/printables/911-call-guide" className={s.guide}>
          <FileText aria-hidden /> Family 911 practice guide <ArrowRight aria-hidden />
        </Link>
      </div>
    </>
  );
}
