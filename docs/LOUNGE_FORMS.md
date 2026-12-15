# Employee forms and credential review

The changes to EmployeeFormsHub, PendingFormsWidget and MyCertsClient affect no signature, protected form, route handler, session, policy, permission, notification, credential status calculation or upload limit.

## Findings

| Area | Reproduction from source | Correction |
| --- | --- | --- |
| Form requests | The sidebar links change the request query. The component previously read it only on mount. A second selection could leave the earlier form and note in the confirmation panel. | Observe the query and clear the previous note when the selected form changes. Keep the sidebar as the only entry. A late response cannot strip a different selection from the URL. |
| Receipt | A successful request cleared the selection that also controlled the visibility of its status. | Display the receipt independently. Show an uncertain-delivery message on network failure. No automatic retries of a write. |
| Assignments | Failed reads looked like empty forms. A single failed fetch could hide the other list as well. The pending widget silently disappeared. | Distinguish initial loading, empty lists, partial results and failures. Make it possible to refresh using the same reads. Preserve successful results and warn when data may be stale. |
| Credentials | Failed reads could leave a permanent loading screen or say there were no credential types. A failed upload could leave its button disabled. Removing a file also lacked network error feedback. | Add readable recovery states. Reset the upload control after settled attempts. Keep entered dates on failure and the original confirmation on removal. State that choosing a file starts the upload and replacement replaces the existing file. |
| Dates | Rendering a date-only value as local midnight in Chicago could show the preceding day. | Format issue and expiration calendar dates in UTC. Keep upload timestamps local and status logic unchanged. |
| Phone and keyboard | Dates had a fixed minimum grid width, no native outline, and small typography. Action labels repeated in every row. A long filename or form title could pinch adjacent controls. | Use wrapping rows, a flexible date grid, 16 px inputs, native focus indicators, larger targets, descriptive action names, expanded state and live feedback. |

## Verification

- Isolated TypeScript strict check passed with the project configuration and no emit.
- Local ESLint with the copied project rules exited 0 with no source diagnostics. The Next plugin reported that the isolated harness has no pages directory.
- Running `TZ=America/Chicago node verify.cjs` passed 48 checks. The first 28 compare the original and revised syntax for every fetch, attachment field, confirmation, history replacement, redirect and link attribute. Twenty server-render assertions cover loading, empty, partial failure, selection, receipt, pending signature, credentials, missing expiration, remove controls and winter and summer date display.
- The patch passed `git apply --check --whitespace=error` against the site at handoff.

The render harness substitutes fictional state, disables network access and does not run effects or event handlers. It provides no evidence of real account behavior, layout in a browser, delivery, completed signatures or stored credentials. No sign-in, file access to employee records, upload, deletion, form submission, message, or live API call was attempted.
