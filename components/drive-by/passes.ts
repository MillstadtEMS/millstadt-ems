export type VariantId = "classic" | "chaos" | "roof" | "reindeer" | "engine" | "ladder";
/** Where Mylie rides on a pass: at the wheel of 3935, or in the back of Jen's sleigh. */
export type MylieSeat = "drive" | "sleigh";
export type Pass = { id: number; variant: VariantId; version: 1 | 2; seed: number; follower?: "engine" | "ladder"; mylie?: MylieSeat };
const VARIANT_WEIGHTS: ReadonlyArray<readonly [VariantId, number]> = [["classic", .34], ["chaos", .22], ["roof", .22], ["reindeer", .22]];
const FOLLOWER_CHANCE = .3;
/** Development only: ?vehicle=ambulance|engine_3911|ladder_3919 pins the drive-by and sends it right away. */
const VEHICLE_FLAG: Readonly<Record<string, VariantId>> = { ambulance: "classic", engine_3911: "engine", ladder_3919: "ladder" };
export function devVehicle(params: URLSearchParams): VariantId | null {
  const key = params.get("vehicle") ?? "";
  return process.env.NODE_ENV === "development" && Object.hasOwn(VEHICLE_FLAG, key) ? VEHICLE_FLAG[key] : null;
}

/** ?preview=ve&driveby-variant=classic|chaos|roof|roof2|reindeer|engine|ladder pins the convoy (cosmetic preview only). */
function previewVariant(): Pick<Pass, "variant" | "version"> | null {
  const params = new URLSearchParams(window.location.search);
  const vehicle = devVehicle(params);
  if (vehicle) return { variant: vehicle, version: 1 };
  if (params.get("preview") !== "ve") return null;
  const asked = params.get("driveby-variant");
  // Fire apparatus can lead a rehearsal without joining the public rotation.
  if (asked === "engine" || asked === "ladder") return { variant: asked, version: 1 };
  if (asked === "roof2") return { variant: "roof", version: 2 };
  return VARIANT_WEIGHTS.some(([id]) => id === asked) ? { variant: asked as VariantId, version: 1 } : null;
}

export function choosePass(id: number, previous: VariantId | null, broken: ReadonlySet<VariantId>): Pass | null {
  const pinned = previewVariant();
  const usable = VARIANT_WEIGHTS.filter(([v]) => !broken.has(v));
  const pool = usable.length > 1 ? usable.filter(([v]) => v !== previous) : usable;
  if (!pool.length && !pinned) return null;
  let roll = Math.random() * pool.reduce((sum, [, w]) => sum + w, 0);
  let variant = pool[0]?.[0] ?? "classic";
  for (const [v, w] of pool) { roll -= w; if (roll <= 0) { variant = v; break; } }
  const chosen = pinned?.variant ?? variant;
  const params = new URLSearchParams(window.location.search);
  const forced = params.get("preview") === "ve" ? params.get("driveby-follower") : null;
  const follower = chosen !== "classic" || forced === "none" ? undefined
    : forced === "engine" || forced === "ladder" ? forced
      : Math.random() < FOLLOWER_CHANCE ? (Math.random() < .5 ? "engine" : "ladder") : undefined;
  // Mylie rides with Jen behind the roof crew; on a classic or chaos pass she drives 3935 or rides in
  // the sleigh (?preview=ve&driveby-mylie=drive|sleigh pins it).
  const seat = params.get("preview") === "ve" ? params.get("driveby-mylie") : null;
  const mylie: MylieSeat | undefined = chosen === "roof" ? "sleigh"
    : chosen !== "classic" && chosen !== "chaos" ? undefined
      : seat === "drive" || seat === "sleigh" ? seat : Math.random() < .5 ? "drive" : "sleigh";
  return {
    id,
    variant: chosen,
    version: pinned?.version ?? (Math.random() < .5 ? 1 : 2),
    seed: Math.floor(Math.random() * 2 ** 31),
    follower,
    mylie,
  };
}

/** Resolves true once every image has loaded and decoded; false if any fails or it takes too long. */
export function preload(urls: string[], signal: AbortSignal, ms = 12_000): Promise<boolean> {
  if (signal.aborted) return Promise.resolve(false);
  const images: HTMLImageElement[] = [];
  const one = (src: string) => new Promise<boolean>(resolve => {
    const img = new window.Image();
    images.push(img);
    img.decoding = "async";
    img.onload = () => {
      if (img.decode) void img.decode().then(() => resolve(true), () => resolve(true));
      else resolve(true);
    };
    img.onerror = () => resolve(false);
    img.src = src;
  });
  return new Promise(resolve => {
    const cancel = () => finish(false);
    const timer = window.setTimeout(cancel, ms);
    signal.addEventListener("abort", cancel, { once: true });
    void Promise.all(urls.map(one)).then(results => finish(results.every(Boolean)));
    function finish(ok: boolean) {
      window.clearTimeout(timer);
      signal.removeEventListener("abort", cancel);
      for (const image of images) image.onload = image.onerror = null;
      resolve(ok);
    }
  });
}
