# Crew Messenger

## Changes

The original conversation switch left the previous recipient’s history, draft, reply selection and pending files in one shared view. A delayed poll, file or send completion could then update the wrong conversation. Each thread now owns its own history, receipts, reactions and recording lifetime. Unsaved text, reply references and pending attachments stay in a per-conversation map in memory while Messenger stays mounted. There is no new browser storage. Closing a thread stops any unfinished recording and releases the microphone. A separate Send action is still required after attaching a voice note.

Conversation lookup matches a crew member or group name. The existing roster and group chooser expose loading, failure, no matches and retry feedback. Counts include the signed-in participant, who is omitted from conversation previews by the API. A reply quote moves focus to the original message. Scrolling up to read earlier messages no longer forces the whole page to jump when new messages arrive. A new-message button returns to the latest entry. The composer supports Shift+Enter and waits for text composition, audio and upload completion. Request failures keep the draft available. No failed send is retried automatically.

The conversation list and history ignore stale reads. The history loader follows the existing continuation cursor past 500 rows, overlaps timestamps, deduplicates IDs and rejects mismatched rows and repeated pages. A message receipt that also appeared in a poll no longer displays twice. Long threads need extra history requests. A single history refresh times out after 20 seconds and leaves the previous view available.

## Verification and limits

Five offline tests passed using invented conversations, delayed files, repeated receipts, busy controls and a 1,050-message fixture with a shared timestamp at the page boundary. Isolated TypeScript passed. The three pre-existing image warnings remained. Compare integrated checks separately.

No account, microphone, upload service, persistence, live read receipt, group creation, message delivery or notification was exercised in this review. The server still limits the recent list to 100 conversations. Its send response can return the last row from the first 500 messages rather than the specific new row. The client refreshes history after sending, but exact server receipts, long-thread performance optimization and access to older conversations would require a separate backend change. No authentication, API, database, access, privacy or notification code changed.
