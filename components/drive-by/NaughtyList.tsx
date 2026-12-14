import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useMotionFrame } from "@/lib/motion";
import { REACTION } from "./art";
import styles from "./WinterDriveBy.module.css";

type DecodedFrame = { image: CanvasImageSource & { duration: number | null; close(): void } };
type ImageDecoderLike = {
  tracks: { ready: Promise<void>; selectedTrack: { frameCount: number } | null };
  completed: Promise<void>;
  decode(options: { frameIndex: number }): Promise<DecodedFrame>;
  close(): void;
};
type ImageDecoderClass = {
  new (init: { data: ArrayBuffer; type: string }): ImageDecoderLike;
  isTypeSupported(type: string): Promise<boolean>;
};

/**
 * Santa's naughty-list reaction (680 x 340, its top 680 x 268 over the sleigh art). The animated WebP
 * is decoded frame by frame and played on a clock that Time Out can stop; browsers without
 * ImageDecoder show the animation as an image and keep time with the same clock.
 */
export default function NaughtyList({ paused, onEnd }: { paused: boolean; onEnd: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<"loading" | "canvas" | "image">("loading");
  const frames = useRef<{ image: DecodedFrame["image"]; end: number }[]>([]);
  const shown = useRef(-1);
  const done = useRef(false);

  useMotionFrame(({ elapsed }) => {
    if (done.current) return;
    const list = frames.current;
    const index = list.findIndex(frame => elapsed < frame.end);
    if (mode === "canvas" ? index === -1 : elapsed >= REACTION.ms) {
      done.current = true;
      onEnd();
      return;
    }
    if (index < 0 || shown.current === index) return;
    const context = canvas.current?.getContext("2d");
    if (!context) { setMode("image"); return; }
    context.clearRect(0, 0, 680, 340);
    context.drawImage(list[index].image, 0, 0, 680, 340);
    shown.current = index;
  }, { paused: paused || mode === "loading" });

  useEffect(() => {
    const abort = new AbortController();
    const { signal } = abort;
    let decoder: ImageDecoderLike | null = null;
    const decoded: typeof frames.current = [];
    const release = () => {
      decoder?.close();
      decoder = null;
      for (const { image } of decoded) image.close();
      decoded.length = 0;
    };

    // Bound the wait so a failed image or a stalled decoder cannot strand
    // the convoy in the road. The native image keeps the same playback clock.
    const fail = () => {
      if (signal.aborted) return;
      abort.abort();
      release();
      setMode("image");
    };
    const timeout = window.setTimeout(fail, 5000);
    void (async () => {
      const Decoder = (window as unknown as { ImageDecoder?: ImageDecoderClass }).ImageDecoder;
      if (!Decoder || !(await Decoder.isTypeSupported("image/webp"))) return fail();
      if (signal.aborted) return;
      const response = await fetch(REACTION.src, { signal });
      if (!response.ok) return fail();
      const data = await response.arrayBuffer();
      if (signal.aborted) return;
      const reader = decoder = new Decoder({ data, type: "image/webp" });
      await Promise.all([reader.tracks.ready, reader.completed]);
      if (signal.aborted) return;
      const count = reader.tracks.selectedTrack?.frameCount ?? 0;
      if (!count) return fail();
      let end = 0;
      for (let i = 0; i < count; i++) {
        const { image } = await reader.decode({ frameIndex: i });
        if (signal.aborted) { image.close(); return; }
        end += (image.duration ?? 100_000) / 1000;
        decoded.push({ image, end });
      }
      frames.current = decoded;
      setMode("canvas");
    })().catch(fail).finally(() => window.clearTimeout(timeout));
    return () => {
      abort.abort();
      window.clearTimeout(timeout);
      release();
    };
  }, []);

  return mode === "canvas"
    ? <canvas ref={canvas} className={styles.reaction} width={680} height={340} aria-hidden="true" />
    : <Image className={styles.reaction} src={paused || mode === "loading" ? REACTION.still : REACTION.src}
        alt="" width={680} height={340} unoptimized loading="eager" draggable={false} />;
}
