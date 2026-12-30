# Seasonal themes on Millstadt EMS

The public site enters **winter at midnight on November 18** and returns to the regular design **at midnight on January 2**. Both boundaries use Millstadt time (`America/Chicago`). January 1 is a full winter day. The same calendar works every year without a redeploy.

**One-time exception.** The 2026 season ends at midnight at the start of December 29, 2026 in Chicago. Through the end of January 1, 2027, a winter result from any source, including the editor preview, resolves to normal. The next automatic start is November 18, 2027. Independent New Year greetings and real weather alerts are unaffected.

## What determines the appearance

The server uses `lib/seasonal/themes.ts` for the initial HTML and social image. It uses the first matching rule below.

| Priority | Setting | Result |
| --- | --- | --- |
| 1 | `DISABLE_PUBLIC_SEASONAL_THEMES=true` | Regular appearance, even if an override is set |
| 2 | `PUBLIC_SEASONAL_THEME_OVERRIDE` | A recognized theme ID, including `normal` |
| 3 | `PUBLIC_SEASONAL_THEMES_JSON` | The first enabled window that contains the current Chicago minute, including its end minute |
| 4 | Annual calendar | Winter from November 18 through January 1, regular appearance otherwise |

Supported IDs are `normal`, `winter`, `thanksgiving`, `halloween`, `veterans-day`, `memorial-day` and `independence-day`. Scheduled windows accept the six seasonal IDs. To hold the regular design during winter, set the override to `normal`. Clear the override to resume the calendar.

Use Chicago wall-clock values in `YYYY-MM-DDTHH:mm` format. The first 24 entries are considered. Unrecognized IDs, malformed date strings and reversed ranges are skipped. This example selects the Halloween accent for one day.

```json
[
  {
    "id": "halloween",
    "startsAt": "2027-10-31T00:00",
    "endsAt": "2027-10-31T23:59",
    "enabled": true
  }
]
```

The Visual Editor can temporarily show another theme after hydration. Use `/?preview=ve&season-preview=winter` or `/?preview=ve&season-preview=normal` locally. This cosmetic preview takes priority in the current tab, never grants permissions and does not change what a crawler receives. Remove the query to return to the configured appearance.

## How the switch works

The root layout reads the season at request time. In an open tab, `SeasonalThemeController` checks at the next whole minute, after navigation, when visibility changes and when the browser restores the page. A suspended tab catches up when it wakes. An appearance change updates `html[data-mems-season]` and notifies the subscribed components. The page stays mounted, so the switch does not reload a partially completed form.

The usual site keeps its own branding, service links and ambulance drive-by. Winter-only entry points load the snow, living room, rescue controls, street, village, films, board decorations, snowball activities and seasonal styles on demand. The game starts from the ribbon. Time out pauses ambient snowball play and the saved choice persists. The calendar greeting and Thanksgiving flyby retain their separate date checks.

The station TV loads its winter village separately and never displays the public menu or gameplay controls. Its clock and weather screen remains available while the scene loads or if the seasonal bundle fails. The same session keeper runs through the transition.

At the end of winter, the seasonal components unmount. The snowfall request, canvas animation and visitor controls stop. The shared projectile layer is retired, and winter styles that the browser has already cached no longer apply. The tab loads the social image helper during winter so the switch back to the regular agency mark and the existing financial transparency artwork can happen offline. Pages that opt out of social previews stay opted out.

## Verification

Run the date, metadata and public experience checks from the project root. The boundary tests also trace static imports from public pages and render the regular shell, leadership board and station TV in Node.

```sh
node --import tsx --test scripts/test-season-boundaries.ts
npm run test:public-experience
node --import tsx --test scripts/test-holiday-calendar.ts scripts/test-snowball-round.ts scripts/test-winter-motion.ts
```

For browser verification, use a local production build with `PUBLIC_SEASONAL_THEME_OVERRIDE=normal`, a disconnected content database and Playwright available to the reviewer. Supply the local preview URL to the check.

```sh
node scripts/check-season-load.mjs http://127.0.0.1:3000
```

The browser check covers the homepage, About, Statistics, Leadership and Election Information at phone, tablet and desktop widths. It blocks third-party and API requests. It checks the initial HTML, seasonal asset requests and mounted controls, then switches an open homepage into the winter preview and back without replacing the main content.
