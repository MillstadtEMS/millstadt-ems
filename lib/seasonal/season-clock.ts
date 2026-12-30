import { isSeasonalThemeId, resolveSeasonalTheme, type SeasonalThemePublicConfig } from "./themes";

// Preview changes only the appearance of the current tab. The recurring schedule,
// environment overrides and server-rendered share cards remain authoritative.
export function appearanceAt(config: SeasonalThemePublicConfig, query: URLSearchParams, now: Date) {
  const preview = query.get("preview") === "ve" ? query.get("season-preview") : null;
  return isSeasonalThemeId(preview)
    ? resolveSeasonalTheme({ now, override: preview })
    : resolveSeasonalTheme({ ...config, now });
}

// Align with the next whole minute. Both the recurring Chicago boundaries and
// custom windows have minute precision. Recalculate after a suspended tab wakes.
export function nextSeasonCheck(now: Date) {
  return 60_000 - (now.getTime() % 60_000);
}
