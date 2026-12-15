// The thread API returns up to 500 oldest-first rows. Only the first request
// marks the thread read. A continuation uses the existing "since" parameter.
type ThreadRow = { id: string; conversationId: string; createdAt: string };
type ThreadPage<T extends ThreadRow> = { messages: T[]; readBy?: Record<string, string> };

export async function readThread<T extends ThreadRow>(
  id: string,
  read: (since?: string) => Promise<ThreadPage<T>>,
) {
  const rows = new Map<string, T>();
  let since: string | undefined;
  for (;;) {
    const page = await read(since);
    if (!Array.isArray(page.messages)) throw new Error("Invalid thread response");
    const count = rows.size;
    for (const row of page.messages) {
      if (row.conversationId !== id || !row.id) throw new Error("Unexpected conversation");
      rows.set(row.id, row);
    }
    if (page.messages.length < 500) {
      return { messages: [...rows.values()], readBy: page.readBy ?? {} };
    }
    // Overlap by one millisecond so replies with the same timestamp as the
    // page boundary are included even when the API rounds timestamps.
    const next = new Date(Date.parse(page.messages[page.messages.length - 1].createdAt) - 1).toISOString();
    if (rows.size === count || (since && next <= since)) throw new Error("Incomplete thread history");
    since = next;
  }
}

export function appendConfirmed<T extends ThreadRow>(id: string, current: T[], row: T) {
  if (id !== row.conversationId || current.some(m => m.id === row.id)) return current;
  return [...current, row];
}

// Only in memory, scoped to this Messenger mount. A late file or send result
// updates the composer it came from, even if a different thread is visible.
export function editThread<T>(state: Map<string, T>, id: string, empty: T, edit: (value: T) => T) {
  const next = new Map(state);
  next.set(id, edit(state.get(id) ?? empty));
  return next;
}

export function canSend(draft: string, mediaCount: number, busy: boolean) {
  return !busy && (draft.trim().length > 0 || mediaCount > 0);
}
