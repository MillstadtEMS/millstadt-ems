# Public interior design review

Prior evidence consists of existing browser captures from the earlier work at 390 and 768 pixels in normal mode and 1440 pixels in winter mode. The winter captures predate the earlier changes. They show overlap risks, not the result of this patch. The comparisons here are design decisions for the next pass. Current-build browser verification is separate.

| Screen | Observation and treatment | Check in preview |
| --- | --- | --- |
| Public menu | Users looking for a bill, application or phone number had to know a category or exact navigation label. Three frequent destinations come directly from the offered entries. Search accepts task words, spaces and hyphens while retaining original visible names. | Search for pay bill, jobs, ride-along, warnings, budget and phone. Check arrows, Escape and the focus return. |
| Footer | A second 106px clearance preceded the footer on phones. Small gray text and crowded links were difficult to scan. Removed the duplicate clearance, kept the bottom tab margin, and grouped the address, email and expandable links. | Expand, check focus, version, privacy access and last line above mobile tabs. |
| Shared page opening | Condensed the eyebrow, slightly loosened headline line height and narrowed the gap to actions. Wide single images sit centered when the layout stacks. | Check seasonal artwork clearance and title wrapping at 320, 390 and 768px. |
| Fleet | The last unit was alone on the next line. Three unit codes now share a responsive track with room to reflow at larger text sizes. Shifted the descriptor to its own line. | Jump to each original unit anchor and open equipment details. |
| Gallery | Background tabs showed through the viewer. An opaque surface and side controls in short landscape preserve the photo height. | Open a photo, move between photos, close, and check focus and caption overflow in landscape. |
| Contact | The two summary tiles looked actionable. They now lead to the corresponding on-page emergency or station details. Desktop pairs the station with the response notes. | Use the page jumps only. No numbers or email actions need to be invoked. |
| Billing | Payment, run number and general help had competing weight. The portal stays primary while phone and contact help are secondary. | Verify destination strings only. Keep external services closed. |
| Billing run number | The privacy explanation read as a loose paragraph below a large title. A narrow heading column now anchors the explanation on wider screens. | Check heading and paragraph stack at phone widths. |
| About | Repeated row borders obscured the order of the dated milestones. A continuous timeline connects the original dates. | Verify year alignment without truncation. |
| Leadership | A full-width square portrait took up most of a phone screen. Phone portraits have a smaller maximum width and prose has a measured line length. | Check name, credentials and photo. |
| Medical control | A similar portrait issue was compounded by separate large credential boxes. Label and value rows keep the existing qualifications together. | Check label and value wrapping. Clinical content is unchanged. |
| Careers | Long role titles and secondary descriptions competed with disclosure markers. The icon owns a dedicated phone column and the expanded role has an inset rule. | Open and close roles without starting an application. |
| Community education | Open safety guides ran into the next summary. A left rule and spacing distinguish the answer from the next title. | Verify native disclosure and keyboard access. |
| Board minutes | Repeated boxes competed with the actual minutes. Date and title sit beside the text where space permits. | Use published public records only. Empty or unavailable responses cannot validate populated text. |
| Links | A long list buried later categories. Added four local anchors from existing category labels. | Test local jumps and avoid outbound navigation. |
| Traffic | Reaching the bridge maps required scrolling through embedded maps. A short map index leads directly to local sections. | Validate anchor landings only when Waze is blocked. |
| Events | The embedded calendar needed a clearer focus edge and a matching crop at corners. | Check frame dimensions and focus appearance. Remote calendar content is outside local coverage. |
| Weather | Long alert names and details crowded the same phone row. A stacked alert and wrapping detail line accommodate longer labels. Loading and unavailable screens use less empty height. | Check unavailable state. Do not infer live conditions from a fixture. |
| Statistics | Status copy and percentages blended with the background or adjacent values. A clearer status row, aligned summary and separate date column reduce scanning effort. | Verify empty state and any permitted fixture rows. Existing unavailable-data handling is unchanged. |
| News | Source metadata and titles had little difference in prominence. Narrower copy, stronger titles and wrapping source lines separate them. | Check fallback, metadata and headline wrapping. |
| Bulletin | Skeletons were oversized and empty state text nearly invisible. Aligned the heading and loading pattern with actual posts, with reduced motion respected. | Blocked requests may leave the existing loader pending. Fetch behavior is untouched. |
| Senior center | Empty document slots were visually disabled as a whole. Status text stays readable. Paired photos and date selectors use the available phone width. | Inspect selector row and unavailable document labels. |
| Commercial club | A tall empty notice occupied most of the page. Tighter archive spacing and centered bounded copy keep the month and status associated. | Check selectors and loading or empty state. |
| What's happening | Repeated equal-height cards buried the next choice. Shorter unbadged entries now use an icon beside their text on phones. | Confirm every original link, badge and label remains. |
| Forms directory | Shared card typography and mobile icon spacing carry over without touching protected files. | Visual inspection only. Do not exercise submissions. |
| Testimonials | Review text was small and italicized throughout. Semantic blockquotes, readable attribution and a smaller transition improve separation. | Submission component and actions stay untouched. |
| Donate | Equal columns squeezed instructions. The text now gets the larger desktop column with stronger contrast. | Check copy and assets only. Do not initiate payment. |
| Documentary | A large title, excessive post-player gap and large panel padding delayed access to the streaming link. The media area is bounded, and allow policy denies autoplay while preserving the existing source. | Third-party playback is untested. Do not load external media during restricted checks. |
| Kids Club games | Large introductory type dominated the available phone height. A smaller title, shorter introduction spacing and stronger lower overlay improve readability. | Artwork, links and games remain as supplied. |
| Kids Club printables | Matched the games index's phone scale and overlay while leaving printable assets intact. | Keep print targets and document URLs unchanged. |
| Kids Club activities | Three actions broke across uneven rows. The main action takes the first row, with two secondary choices below. | Check long action labels and larger text sizes. |
| Offline | Full-height spacing put the recovery path too far down. The centered notice is now shorter on phones. | Check readability. No service worker change. |

## Reviewed boundaries

The stroke guide, vitals calculator and consent screen, ECG challenge, privacy, election information, financial hub, application, request forms, badges, and printable call guide have no direct patch. Existing creative, clinical, legal, financial, security and form behavior remains in place. The general Kids Club and weather test pages use their existing content with shared public layout where applicable. Earlier community-today captures resembled the home route. Review-gated election and calculator screens in the older captures show the signed-out boundary only. No authenticated page verification is implied.

Local patch checks cover parsing, existing attribute and call strings, menu lookup cases and protected-file exclusion. A live feed, a remote document, an external player, a form submission, financial transactions and authentication were never tested in this review.
