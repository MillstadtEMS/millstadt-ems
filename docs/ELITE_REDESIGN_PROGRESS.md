# Millstadt EMS redesign

This local branch began at 8eb6017 on December 14, 2026, after the earlier approved release. Keep this work local until the owner checks preview protection. No changes to the protected forms, fingerprints, CAD ticker, route handlers, seasonal dates, existing test assertions, dependencies, workflow or deployment configuration.

## Baseline

Read the project instructions, form protection guide, public audit, board guide, seasonal guide and installed Next guides. TypeScript passed. ESLint recorded 42 warnings and no errors. All 36 form cases, 97 contract checks, mutation and fingerprint checks, recurring seasonal checks and public UX checks passed. The financial link already passed the protected-area check at this starting point. Preserve the exact block and nav entry.

## Foundation

- Saved the baseline production build for phone, tablet and desktop comparisons in both seasons. No application database is configured locally.
- In the production CSS at 390 and 1280 px, removing 223 unlayered duplicate utility rules kept p-4 at 16 px, mt-3 at 12 px, mb-2 at 8 px, gap-4 at 16 px and w-10 at 40 px. The old zero-value failure is no longer reproducible. Native space-y adds an end margin. The duplicate added a start margin to the following sibling, doubling a flex gap. Use Tailwind 4's layers directly.
- Folded the dormant config's palette into a CSS theme shared by modules. Added explicit control, spacing, type, focus, surface and motion values. No source loaded the old config.
- Shared pause, reduced motion, visibility, elapsed frames, input and in-view logic now live under lib/motion.

Next up are seasonal isolation and navigation, public pages, winter scenes and safe signed-out staff styling. Check the complete branch against its own starting point before owner review.

## Seasonal shell and navigation

The 312 baseline views covered 52 public route templates at three sizes and both settings. The offline fallback alone retained a winter render when normal was explicitly selected. Removed its forced static render. Public asset caching and protected-route exclusions are unchanged.

The new seasonal clock aligns to the minute and rechecks when a page returns. Keep the form or game mounted while unmounting the weather layer, seasonal header, footer convoy, music and station scenes. The navigation panel now restores focus to the opener. The holiday lights, portraits and reactions are seasonal. The drive-by has separate motion, cast and artwork modules. The full calendar assertions and protected script are unchanged.

## Public interiors

The foundation and seasonal shell passed all seven pre-commit checks plus the build and security suite. Standardized interior headings, contact rows, directory links, statistics and tables. Kept news, weather, documents, board minutes, financial and election data sources intact. Kids Club uses the native spacing scale and separate print rules. The ECG trace now observes visibility and reduced motion. No login, live form submission or notification testing was performed.

The new seasonal tests cover midnight, previews, social cards, import paths and normal-mode server markup. The browser check is optional and uses an existing developer installation. No app dependencies changed.

## Home, gallery and forms

The first view now leaves the main actions fully visible from first paint. The slideshow respects page visibility, the viewport, user pause and reduced motion. The single original financial graphic moved to the hero with its protected markup unchanged. The running call total has a visual count-up on its first appearance and exposes only the finished value to assistive technology. A native photo transition is limited to the viewer, with normal switching on older browsers. Application form adjustments use outer CSS only.

Updated the public UX test to verify the hero subscribes to shared visibility and intersection hooks, pauses the timer when unseen and cleans up the shared listener. The previous assertion required the listener to be defined in the carousel itself.

## Christmas interactions

Separated snowball travel, rink characters and trinket behaviour from their scene coordinators. Snow uses elapsed active time with a separate reduced budget on Tesla and data saver connections. Share pause and disposal paths, stop lingering snowball effects on exit, respect motion preferences and keep audio activation tied to a user gesture. Slower light patterns apply to the rescue, drive-by, time-out sign and pull station.

The first built-site resource inspection found winter CSS bundled with the normal drive-by despite the dynamic imports. An additional production check is needed before signing off on this boundary. The two preceding public commits passed all nine checks.

## Production asset boundary

The TV mounted the normal drive-by through the same dependency as the winter scenes. Passing the holiday slots into the station renderer fixed the CSS grouping without adding another stylesheet. Six ordinary production routes, including offline, and 22 linked startup assets passed the isolated check. The winter interaction commit passed all nine checks.

## Homepage follow-up

Phone and desktop review caught an older first-section rule forcing every child to position relative. This pushed the controls below the fold on phones and collapsed the photograph on desktop. Excluded the agency cover from that rule. Confirmed the photo and links at both sizes, and keyboard opening, Escape and focus return in the mobile menu. The production boundary commit passed all nine checks.

## Control and staff checks

The public status strip has higher contrast for the idle message and a 44px log button inside the existing 46px bar. The pinned ticker and polling route are unchanged. Inspected all six signed-out paths at 390px. Admin, inventory and truck check redirect to the lounge. Board keeps its brass accents. The station has no local password configured. The station's plain Millstadt lettering used a winter URL, so it is now imported as a standalone year-round mark. Added this entry screen to the production startup check.

The cover follow-up passed all nine checks. Confirm signed-in paths, physical device performance and long-running TV behaviour in an authorized review environment. No deployment or preview has been requested from this branch. The owner must confirm access protection before pushing.
