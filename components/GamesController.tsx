import Image from "next/image";

// Each link keeps its own visible label and shares one transparent asset.
export default function GamesController({ className }: { className?: string }) {
  return <Image src="/images/millstadt-ems/games-controller.webp" alt="" unoptimized
    width={216} height={152} loading="eager" className={className} draggable={false} />;
}
