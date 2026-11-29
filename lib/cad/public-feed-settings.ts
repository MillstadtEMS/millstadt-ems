/**
 * Hover-box settings as the public feed uses them.
 *
 * The feed must keep answering even if the settings cannot be read, so a
 * failed read falls back to the strictest settings instead of an error, and
 * a successful read is reused briefly so the feed adds almost no database work.
 */
import type { HoverFieldSettings } from "./hoverSettings";
import { STRICTEST_PUBLIC_SETTINGS } from "./public-feed";
import { getHoverSettings } from "./settings";

const REUSE_MS = 30_000;
let cached: { at: number; value: HoverFieldSettings } | null = null;

export async function getPublicFeedSettings(
  read: () => Promise<HoverFieldSettings> = getHoverSettings,
  now: () => number = Date.now,
): Promise<HoverFieldSettings> {
  if (cached && now() - cached.at < REUSE_MS) return cached.value;
  try {
    const value = await read();
    cached = { at: now(), value };
    return value;
  } catch {
    return STRICTEST_PUBLIC_SETTINGS;
  }
}

/** Test hook. */
export function resetPublicFeedSettingsCache(): void {
  cached = null;
}
