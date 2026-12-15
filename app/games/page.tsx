import Image from "next/image";
import Link from "next/link";
import { Gamepad2, Play } from "lucide-react";
import { fullTitle, title } from "@/lib/games/medic-munch/copy";

export const metadata = {
  title: "Games",
  description: fullTitle + ". Play in your browser or visit Kids Club for six family games.",
};

export default function GamesPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 pt-5 pb-28 sm:px-8 md:py-12">
      <h1 className="mb-5 flex items-center gap-3 text-3xl font-black sm:text-4xl">
        <Gamepad2 aria-hidden className="size-9 text-amber-300" /> Games
      </h1>
      <Link href="/games/medic-munch" aria-label={"Play " + title}
        className="group grid items-center overflow-hidden rounded-3xl border border-sky-300/20 bg-[#07132a] shadow-xl outline-offset-4 transition-colors hover:border-amber-300 focus-visible:outline-amber-300 sm:grid-cols-[44%_1fr]">
        <Image src="/games/medic-munch-icon.png" alt={fullTitle} width={720} height={720} priority unoptimized
          className="mx-auto w-full max-w-[min(33svh,300px)] [image-rendering:pixelated] sm:max-w-none" />
        <div className="flex flex-col items-center px-6 pb-7 pt-1 text-center sm:items-start sm:p-8 sm:text-left lg:p-12">
          <h2 className="sr-only sm:not-sr-only sm:text-4xl sm:font-black sm:text-white">{title}</h2>
          <p className="order-2 mt-5 text-base leading-relaxed text-slate-200 sm:order-none sm:mt-3 sm:text-lg">
            It’s 6:59. The coffee’s hot, the nurse wants report, and you’ve got one minute left on shift. Good luck with that.
          </p>
          <span className="mt-2 sm:mt-5 inline-flex min-h-12 items-center gap-3 rounded-lg bg-amber-300 px-6 py-3 font-extrabold text-slate-950 shadow-[0_4px_0_#b56510] group-hover:bg-amber-200">
            <Play aria-hidden size={19} fill="currentColor" /> Play {title}
          </span>
          <p className="order-3 mt-4 text-sm text-slate-300">Use the arrow keys, WASD or swipes. Scores stay on this device.</p>
        </div>
      </Link>
      <Link href="/kids-club" className="mt-8 flex flex-col items-center gap-5 rounded-3xl border-2 border-sky-300 bg-sky-100 p-5 text-center text-[#122957] hover:bg-sky-200 sm:flex-row sm:gap-9 sm:p-8 sm:text-left">
        <Image src="/kids-club/rescue-crew.webp" alt="" width={312} height={208} sizes="(min-width:640px) 240px, 205px" className="w-[205px] sm:w-[240px]" />
        <div>
          <h2 className="text-3xl font-black">Millstadt EMS Kids Club</h2>
          <p className="mt-2 text-lg font-semibold">Join Patch for six games. Build a road, pack an ambulance or give 3935 a new paint job.</p>
          <span className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#122957] px-5 font-black text-white"><Play size={17} aria-hidden fill="currentColor" /> Visit Kids Club</span>
        </div>
      </Link>
    </div>
  );
}
