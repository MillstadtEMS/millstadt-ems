"use client";

import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import {
  commentReceipt, matchingPosts, matchCrew, mentionAt, postReady, postReceipt,
  readComments, readPosts, readRoster, wallJSON,
  type Post, type Reaction, type WallComment as Comment,
} from "./wallFeed";

interface RosterMember { id: string; firstName: string; lastName: string }

const WALL_SUBJECT_TAGS = [
  "Agency announcements",
  "New hires",
  "Promotions",
  "Clinical saves",
  "Training photos",
  "Community event photos",
  "Equipment updates",
  "Message from the Chief",
  "Shift highlights",
  "Recognition posts",
] as const;
type WallSubjectTag = (typeof WALL_SUBJECT_TAGS)[number];

const SUBJECT_TINT: Record<string, string> = {
  "Agency announcements":   "var(--mas-subj-announcements)",
  "New hires":              "var(--mas-subj-new-hires)",
  "Promotions":             "var(--mas-subj-promotions)",
  "Clinical saves":         "var(--mas-subj-saves)",
  "Training photos":        "var(--mas-subj-training)",
  "Community event photos": "var(--mas-subj-community)",
  "Equipment updates":      "var(--mas-subj-equipment)",
  "Message from the Chief": "var(--mas-subj-chief)",
  "Shift highlights":       "var(--mas-subj-shift)",
  "Recognition posts":      "var(--mas-subj-recognition)",
};

const REACTIONS = ["👍", "❤️", "👀", "🚑", "🔥", "🙏"];

export interface WallMe {
  id: string;
  firstName: string;
  lastName: string;
  photoUrl: string | null;
  isAdmin: boolean;
}

export default function Wall({ me }: { me: WallMe }) {
  return <StationWall key={me.id} me={me} />;
}

// Reads are cancelled on unmount. Never automatically repeat a write after a
// timeout. It may already have been accepted by the station.
async function request(path: string, options: RequestInit = {}) {
  const controller = new AbortController();
  const abort = () => controller.abort();
  const timer = window.setTimeout(abort, 25_000);
  options.signal?.addEventListener("abort", abort, { once: true });
  try {
    const response = await fetch(path, { ...options, signal: controller.signal });
    return await wallJSON(response);
  } finally {
    window.clearTimeout(timer);
    options.signal?.removeEventListener("abort", abort);
  }
}

function sendJSON(data: object) {
  return { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) };
}

function StationWall({ me }: { me: WallMe }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [roster, setRoster] = useState<RosterMember[]>([]);
  const [rosterError, setRosterError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [revision, setRevision] = useState(0);
  const [pending, setPending] = useState(0);
  const [filterSubject, setFilterSubject] = useState<WallSubjectTag | null>(null);
  const [search, setSearch] = useState("");
  const [savedOnly, setSavedOnly] = useState(false);
  const loadRef = useRef<AbortController | null>(null);

  const load = useCallback(async () => {
    loadRef.current?.abort();
    const controller = new AbortController();
    loadRef.current = controller;
    const signal = controller.signal;
    setLoading(true);
    setFailed(false);
    // The composer and all reply fields share one roster. If unavailable,
    // ordinary posts and replies remain usable.
    request("/api/lounge/roster", { signal })
      .then(data => {
        if (signal.aborted) return;
        setRoster(readRoster(data.employees));
        setRosterError(false);
      })
      .catch(() => { if (!signal.aborted) setRosterError(true); });
    try {
      const data = await request("/api/lounge/feed", { signal });
      if (signal.aborted) return;
      setPosts(readPosts(data.posts));
      setRevision(v => v + 1);
    } catch {
      if (!signal.aborted) setFailed(true);
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, []);
  useEffect(() => {
    void load();
    return () => loadRef.current?.abort();
  }, [load]);

  const onCount = useCallback((id: string, count: number) => {
    setPosts(all => all.map(p => p.id === id && p.commentCount !== count ? { ...p, commentCount: count } : p));
  }, []);

  // Refresh and mutations cannot race. Comment counts come from the open
  // thread, so changing a reaction can never undo a just-added reply.
  async function writing(operation: () => Promise<void>) {
    setPending(n => n + 1);
    try { await operation(); } finally { setPending(n => n - 1); }
  }

  function clearFilters() {
    setFilterSubject(null);
    setSavedOnly(false);
    setSearch("");
  }

  function onCreate(body: string, media: Post["media"], subject: WallSubjectTag | null, mentions: string[]) {
    return writing(async () => {
      const data = await request("/api/lounge/feed", sendJSON({ body, media, subject, mentions }));
      const post = postReceipt(data.post);
      setPosts(all => [post, ...all.filter(p => p.id !== post.id)]);
      clearFilters();
    });
  }

  function changePost(id: string, action: "pin" | "react" | "save" | "delete", data?: object) {
    return writing(async () => {
      const path = `/api/lounge/feed/${id}`;
      if (action === "delete") {
        const receipt = await request(path, { method: "DELETE" });
        if (receipt.ok !== true) throw new Error("Missing delete confirmation");
        setPosts(all => all.filter(p => p.id !== id));
        return;
      }
      const response = await request(path + "/" + action, data ? sendJSON(data) : { method: "POST" });
      const updated = postReceipt(response.post, id);
      const field = action === "save" ? "savedByMe" : action === "pin" ? "pinned" : "reactions";
      setPosts(all => all.map(p => p.id === id ? { ...p, [field]: updated[field] } : p));
    });
  }

  const visible = matchingPosts(posts, search, filterSubject, savedOnly);
  const shown = new Set(visible.map(p => p.id));
  const pinned = visible.some(p => p.pinned);
  const filtered = Boolean(filterSubject || savedOnly || search.trim());
  const ordered = [...posts.filter(p => p.pinned), ...posts.filter(p => !p.pinned)];

  return (
    <section className="mas-wall" aria-label="Station wall">
      <style>{WALL_CSS}</style>
      <header className="mas-wall-head">
        <div>
          <span className="mas-wall-kicker">Station wall</span>
          <h2 className="mas-wall-title">Crew feed</h2>
        </div>
        <button type="button" className="mas-chip" onClick={load} disabled={loading || pending > 0}>
          {loading ? "Loading…" : failed ? "Try again" : "Refresh feed"}
        </button>
      </header>

      {failed && <p role="alert" className="mas-wall-error">
        {posts.length ? "Couldn’t refresh. You’re seeing the last loaded posts." : "Couldn’t load the feed. Check your connection and try again."}
      </p>}
      {rosterError && <p role="status" className="mas-wall-error">Tag suggestions are unavailable. Refresh the feed to try again.</p>}

      <Composer me={me} onCreate={onCreate} roster={roster} loading={loading} />

      <div className="mas-wall-tools">
        <input type="search" aria-label="Search loaded posts" placeholder="Search posts, crew or topics"
          value={search} onChange={e => setSearch(e.target.value)} />
        <button type="button" className={savedOnly ? "mas-chip is-active" : "mas-chip"}
          aria-pressed={savedOnly} onClick={() => setSavedOnly(v => !v)}>Saved only</button>
      </div>
      <SubjectFilterBar value={filterSubject} onChange={setFilterSubject} posts={posts} />
      <div className="mas-wall-results">
        <span role="status" className="mas-wall-count">
          {loading ? "Loading the feed…" : failed && !posts.length ? "Feed unavailable" :
            `${visible.length} of ${posts.length} loaded ${posts.length === 1 ? "post" : "posts"}`}
        </span>
        {filtered && <button type="button" onClick={clearFilters} className="mas-post-action">Clear filters</button>}
      </div>
      {!loading && !failed && !visible.length && (
        filtered ? <p className="mas-wall-loading">No matching posts in this feed.</p> : <EmptyState />
      )}
      {pinned && <div className="mas-wall-pin-band"><span className="mas-wall-pin-band-label">Pinned</span></div>}
      <div className="mas-wall-feed">
        {/* Stable keys preserve a half-written reply when filtering or pinning. */}
        {ordered.map(p => (
          <PostCard key={p.id} post={p} me={me} hidden={!shown.has(p.id)}
            loading={loading} roster={roster} revision={revision} onCount={onCount} writing={writing}
            onDelete={() => changePost(p.id, "delete")}
            onPin={() => changePost(p.id, "pin", { pinned: !p.pinned })}
            onSave={() => changePost(p.id, "save")}
            onReact={kind => changePost(p.id, "react", { kind })}
          />
        ))}
      </div>
    </section>
  );
}

function useDraft(roster: RosterMember[]) {
  const [body, setBody] = useState("");
  const [mentioned, setMentioned] = useState<RosterMember[]>([]);
  const [token, setToken] = useState<ReturnType<typeof mentionAt>>(null);
  const [choice, setChoice] = useState(0);
  const field = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const menuId = useId();
  const matches = token ? matchCrew(roster, token.query) : [];
  const active = matches[choice] ?? matches[0];
  const live = mentioned.filter(m => body.includes(`@${m.firstName} ${m.lastName}`));
  function clear() {
    setBody(""); setMentioned([]); setToken(null);
  }
  function pick(m: RosterMember) {
    if (!token) return;
    const start = body.slice(0, token.start) + `@${m.firstName} ${m.lastName} `;
    const next = start + body.slice(token.end);
    setBody(next);
    setMentioned([...live.filter(person => person.id !== m.id), m]);
    setToken(null);
    requestAnimationFrame(() => {
      field.current?.focus();
      field.current?.setSelectionRange(start.length, start.length);
    });
  }
  function change(input: HTMLInputElement | HTMLTextAreaElement) {
    field.current = input;
    setBody(input.value);
    setMentioned(old => old.filter(m => input.value.includes(`@${m.firstName} ${m.lastName}`)));
    setToken(mentionAt(input.value, input.selectionStart ?? input.value.length));
    setChoice(0);
  }
  function handleKey(e: KeyboardEvent) {
    if (e.nativeEvent.isComposing) return true;
    if (!active) return false;
    if (e.key === "Escape") setToken(null);
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      const next = (choice + (e.key === "ArrowDown" ? 1 : -1) + matches.length) % matches.length;
      setChoice(next);
      document.getElementById(menuId + next)?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter" && !e.shiftKey) pick(active);
    else return false;
    e.preventDefault();
    e.stopPropagation();
    return true;
  }
  function suggestions(above = false) {
    return !!active && (
      <div id={menuId} role="listbox" aria-label="Tag a teammate" className={"mas-mention-pop" + (above ? " is-above" : "")}>
        {matches.map((m, i) => (
          <button key={m.id} type="button" role="option" aria-selected={m.id === active.id} id={menuId + i}
            tabIndex={-1} onMouseDown={e => e.preventDefault()} onClick={() => pick(m)} className="mas-mention-pop-item">
            {m.firstName} {m.lastName}
          </button>
        ))}
      </div>
    );
  }
  return {
    body, clear, change, handleKey, suggestions, focus: () => field.current?.focus(),
    ids: live.map(m => m.id),
    attributes: {
      value: body,
      onBlur: () => setToken(null),
      onClick: () => setToken(null),
      "aria-autocomplete": "list" as const,
      "aria-controls": active ? menuId : undefined,
      "aria-activedescendant": active ? menuId + matches.indexOf(active) : undefined,
    },
  };
}

function Composer({
  me, onCreate, roster, loading,
}: {
  me: WallMe;
  roster: RosterMember[];
  loading: boolean;
  onCreate: (body: string, media: Post["media"], subject: WallSubjectTag | null, mentions: string[]) => Promise<void>;
}) {
  const draft = useDraft(roster);
  const [posting, setPosting] = useState(false);
  const [media, setMedia] = useState<Post["media"]>([]);
  const [uploading, setUploading] = useState(false);
  const [subject, setSubject] = useState<WallSubjectTag | null>(null);
  const [error, setError] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [success, setSuccess] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  function pickMedia() { fileRef.current?.click(); }
  async function onFiles(input: HTMLInputElement) {
    const files = Array.from(input.files ?? []);
    input.value = "";
    if (!files.length || posting || uploading) return;
    setUploading(true);
    setUploadError("");
    setSuccess(false);
    const skipped: string[] = [];
    try {
      const { upload } = await import("@vercel/blob/client");
      for (const f of files) {
        if (!f.size || f.size > 500 * 1024 * 1024) {
          skipped.push(f.name);
          continue;
        }
        try {
          const pathname = `lounge-wall/${Date.now()}-${(f.name || "upload").replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 100)}`;
          const blob = await upload(pathname, f, {
            access: "public",
            handleUploadUrl: "/api/lounge/feed/media",
            contentType: f.type || undefined,
            clientPayload: JSON.stringify({ mime: f.type || "" }),
            multipart: true,
          });
          const kind = f.type.startsWith("video/") || /\.(mp4|mov|webm|m4v|3gp|3gpp|avi)$/i.test(f.name)
            ? "video" : "image";
          setMedia(s => [...s, { url: blob.url, kind, name: f.name }]);
        } catch {
          skipped.push(f.name);
        }
      }
      if (skipped.length) setUploadError(`Couldn’t attach ${skipped.join(", ")}. Check the files and try again. Use files up to 500 MB each.`);
    } catch {
      setUploadError("Couldn’t start uploading. Check your connection and attach the files again.");
    } finally {
      setUploading(false);
    }
  }
  function removeMedia(url: string) { setMedia(s => s.filter(m => m.url !== url)); }

  const canPost = !loading && !uploadError && postReady(draft.body, media.length, posting, uploading);
  async function submit() {
    if (!canPost) return;
    setPosting(true);
    setError("");
    try {
      await onCreate(draft.body.trim(), media, subject, draft.ids);
      draft.clear();
      setMedia([]);
      setSubject(null);
      setSuccess(true);
    } catch {
      setError("Couldn’t confirm your post. Your draft is here. Refresh the feed before trying again to avoid a duplicate.");
    } finally {
      setPosting(false);
    }
  }

  return (
    <div className="mas-composer">
      <div className="mas-composer-row">
        <Avatar firstName={me.firstName} lastName={me.lastName} photoUrl={me.photoUrl} size={40} />
        <div className="mas-composer-input-wrap">
          <textarea
            {...draft.attributes}
            aria-label="Write a station post"
            readOnly={posting}
            onChange={e => { setSuccess(false); draft.change(e.target); }}
            onKeyDown={e => {
              if (posting || draft.handleKey(e)) return;
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                void submit();
              }
            }}
            placeholder="Share something with the crew. Type @ to tag a teammate."
            rows={3}
            className="mas-composer-textarea"
          />
          {draft.suggestions()}
        </div>
      </div>

      {error && <p role="alert" className="mas-wall-error">{error}</p>}
      {uploadError && <div className="mas-wall-error">
        <p role="alert">{uploadError}</p>
        <button type="button" className="mas-chip" onClick={() => setUploadError("")}>Continue without missing files</button>
      </div>}
      {success && <p role="status" className="mas-wall-count">Posted to the crew feed.</p>}
      {media.length > 0 && (
        <div className="mas-composer-media">
          {media.map((m) => (
            <div key={m.url} className="mas-composer-media-tile">
              {m.kind === "image" ? (
                <img src={m.url} alt="" />
              ) : m.kind === "video" ? (
                <video src={m.url} muted playsInline />
              ) : (
                <div className="mas-composer-media-file">{m.name ?? "Attachment"}</div>
              )}
              <button type="button" disabled={posting} onClick={() => removeMedia(m.url)} className="mas-composer-media-rm" aria-label={m.name ? "Remove " + m.name : "Remove attachment"}>
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="mas-composer-actions">
        <div className="mas-composer-actions-left">
          <label className="mas-composer-subject">
            <span>Topic</span>
            <select
              disabled={posting} value={subject ?? ""}
              onChange={(e) => setSubject((e.target.value || null) as WallSubjectTag | null)}
              style={subject ? { color: SUBJECT_TINT[subject], borderColor: SUBJECT_TINT[subject] } : undefined}
            >
              <option value="">No topic</option>
              {WALL_SUBJECT_TAGS.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={pickMedia}
            disabled={uploading || posting}
            className="mas-composer-attach"
          >
            {uploading ? "Uploading…" : "Photo or video"}
          </button>
          <input
            ref={fileRef}
            type="file"
            multiple
            accept="image/*,video/*"
            style={{ display: "none" }}
            onChange={(e) => onFiles(e.target)}
          />
        </div>
        <div className="mas-composer-actions-right">
          <span className="mas-composer-hint mas-mono">Ctrl or ⌘ + Enter</span>
          <button
            type="button"
            onClick={submit}
            disabled={!canPost}
            className="mas-composer-post"
          >
            {posting ? "Posting…" : "Post"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Subject filter ───────────────────────────────────────────────────────
function SubjectFilterBar({
  value,
  onChange,
  posts,
}: {
  value: WallSubjectTag | null;
  onChange: (v: WallSubjectTag | null) => void;
  posts: Post[];
}) {
  const counts = WALL_SUBJECT_TAGS.reduce<Record<string, number>>((acc, t) => {
    acc[t] = posts.filter((p) => p.subject === t).length;
    return acc;
  }, {});
  return (
    <div className="mas-filter" role="group" aria-label="Filter by topic">
      <button
        type="button"
        aria-pressed={value === null} onClick={() => onChange(null)}
        className={value === null ? "mas-chip is-active" : "mas-chip"}
      >
        All topics
      </button>
      {WALL_SUBJECT_TAGS.map((t) => {
        const c = counts[t];
        if (c === 0) return null;
        const active = value === t;
        const tint = SUBJECT_TINT[t];
        return (
          <button
            key={t}
            type="button"
            aria-pressed={active} onClick={() => onChange(active ? null : t)}
            className={active ? "mas-chip is-active" : "mas-chip"}
            style={{
              color: active ? "var(--mas-ink-on-light)" : tint,
              background: active ? tint : "transparent",
              borderColor: active ? tint : `color-mix(in srgb, ${tint} 40%, transparent)`,
            }}
          >
            {t} <span className="mas-chip-count mas-numeric">{c}</span>
          </button>
        );
      })}
    </div>
  );
}

interface ThreadProps {
  roster: RosterMember[];
  revision: number;
  writing: (operation: () => Promise<void>) => Promise<void>;
  onCount: (id: string, count: number) => void;
}

function PostCard({
  post, me, onDelete, onPin, onSave, onReact, hidden, loading, ...thread
}: ThreadProps & {
  post: Post;
  me: { id: string; isAdmin: boolean };
  hidden: boolean;
  loading: boolean;
  onDelete: () => Promise<void>;
  onPin: () => Promise<void>;
  onSave: () => Promise<void>;
  onReact: (k: string | null) => Promise<void>;
}) {
  const myReaction = post.reactions.find(r => r.userId === me.id)?.kind ?? null;
  const [comments, setComments] = useState<"initial" | "open" | "closed">("initial");
  const [error, setError] = useState("");
  const [acting, setActing] = useState(false);
  const tint = post.subject ? SUBJECT_TINT[post.subject] : null;
  const disabled = acting || loading;
  useEffect(() => { setError(""); }, [thread.revision]);
  async function perform(operation: () => Promise<void>) {
    if (disabled) return;
    setError("");
    setActing(true);
    try { await operation(); }
    catch { setError("Couldn’t confirm that change. Refresh the feed before trying again."); }
    finally { setActing(false); }
  }

  return (
    <article hidden={hidden} aria-busy={acting} className={post.pinned ? "mas-post is-pinned" : "mas-post"}>
      <header className="mas-post-head">
        <Avatar firstName={post.author.firstName} lastName={post.author.lastName} photoUrl={post.author.photoUrl} size={38} />
        <div className="mas-post-byline">
          <div className="mas-post-name-row">
            <span className="mas-post-name">{post.author.firstName} {post.author.lastName}</span>
            {post.author.isAdmin && <span className="mas-post-admin">Admin</span>}
          </div>
          <div className="mas-post-meta">
            {(post.author.position ?? post.author.certification) && (
              <>{post.author.position ?? post.author.certification} · </>
            )}
            <span className="mas-mono">{timeAgo(post.createdAt)}</span>
          </div>
        </div>
        {post.pinned && <span className="mas-post-pin-badge">Pinned</span>}
      </header>

      {post.subject && tint && (
        <span
          className="mas-post-subject"
          style={{
            color: tint,
            background: `color-mix(in srgb, ${tint} 12%, transparent)`,
            borderColor: `color-mix(in srgb, ${tint} 36%, transparent)`,
          }}
        >
          {post.subject}
        </span>
      )}

      {post.body && (
        <p className="mas-post-body">
          {renderBodyWithMentions(post.body, post.mentions)}
        </p>
      )}

      {post.media.length > 0 && <PostMedia media={post.media} />}

      <footer className="mas-post-footer">
        <ReactionPicker current={myReaction} reactions={post.reactions} disabled={disabled}
          onPick={kind => perform(() => onReact(myReaction === kind ? null : kind))} />
        <button type="button" disabled={acting} aria-expanded={comments === "open"}
          onClick={() => setComments(v => v === "open" ? "closed" : "open")} className="mas-post-action">
          {comments === "open" ? "Hide replies" : "Reply"} <span className="mas-numeric">{post.commentCount}</span>
        </button>
        <button type="button" disabled={disabled} aria-pressed={post.savedByMe}
          onClick={() => perform(onSave)} className={post.savedByMe ? "mas-post-action is-active" : "mas-post-action"}>
          {post.savedByMe ? "Saved" : "Save"}
        </button>
        <div style={{ flex: 1 }} />
        {me.isAdmin && (
          <button type="button" disabled={disabled} onClick={() => perform(onPin)} className="mas-post-action is-quiet">{post.pinned ? "Unpin" : "Pin"}</button>
        )}
        {(post.author.id === me.id || me.isAdmin) && (
          <button type="button" disabled={disabled} onClick={() => { if (confirm("Delete this post?")) void perform(onDelete); }}
            className="mas-post-action is-danger">Delete</button>
        )}
      </footer>

      {error && <p role="alert" className="mas-wall-error">{error}</p>}
      {comments !== "initial" &&
        <CommentSection {...thread} postId={post.id} me={me} disabled={disabled} open={comments === "open"}
          writing={async operation => {
            setActing(true);
            try { await thread.writing(operation); } finally { setActing(false); }
          }} />}
    </article>
  );
}

function PostMedia({ media }: { media: Post["media"] }) {
  const isSingle = media.length === 1;
  return (
    <div className={isSingle ? "mas-post-media is-single" : "mas-post-media"}>
      {media.map((m, i) =>
        m.kind === "video" ? (
          <div key={i} className="mas-post-media-tile">
            <video src={m.url} controls playsInline preload="metadata" />
          </div>
        ) : (
          <a key={i} href={m.url} target="_blank" rel="noreferrer" className="mas-post-media-tile">
            {m.kind === "image" ? (
              <img src={m.url} loading="lazy" alt={m.name || "Open attached photo"} />
            ) : (
              <div className="mas-post-media-file">
                <span>Attachment</span>
                <strong>{m.name ?? "Open file"}</strong>
              </div>
            )}
          </a>
        ),
      )}
    </div>
  );
}

// ── Reactions ────────────────────────────────────────────────────────────
function ReactionPicker({
  current, reactions, onPick, disabled,
}: {
  current: string | null;
  reactions: Reaction[];
  onPick: (kind: string) => void;
  disabled: boolean;
}) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const counts = new Map<string, number>();
  for (const r of reactions) counts.set(r.kind, (counts.get(r.kind) ?? 0) + 1);
  const top = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  return (
    <div className="mas-react" ref={box}
      onBlur={e => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
      onKeyDown={e => {
        if (e.key === "Escape" && open) {
          e.stopPropagation();
          setOpen(false);
          trigger.current?.focus();
        }
      }}>
      <button ref={trigger} type="button" disabled={disabled} aria-expanded={open} onClick={() => setOpen(v => !v)}
        className={current ? "mas-react-trigger is-active" : "mas-react-trigger"}
        aria-label={current ? "Change reaction " + current : "React"}>
        {current ?? "React"}
      </button>
      {top.length > 0 && (
        <div className="mas-react-summary">
          {top.map(([kind, count]) => (
            <span key={kind}>{kind} <span className="mas-numeric">{count}</span></span>
          ))}
        </div>
      )}
      {open && (
        <div className="mas-react-pop" role="group" aria-label="Choose a reaction">
          {REACTIONS.map((r, i) => (
            <button
              key={r}
              type="button"
              disabled={disabled}
              aria-pressed={r === current}
              aria-label={(r === current ? "Remove " : "") + ["Like", "Love", "Watching", "Ambulance", "Fire", "Thanks"][i]}
              onClick={() => { setOpen(false); trigger.current?.focus(); onPick(r); }}
              className="mas-react-pop-btn"
            >
              {r}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function CommentSection({
  postId, me, roster, onCount, writing, revision, disabled, open,
}: ThreadProps & {
  postId: string;
  me: { id: string; isAdmin: boolean };
  disabled: boolean;
  open: boolean;
}) {
  const draft = useDraft(roster);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [busy, setBusy] = useState<"reply" | "delete" | null>(null);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const { signal } = controller;
    setError("");
    setLoading(true);
    setFailed(false);
    request(`/api/lounge/feed/${postId}/comments`, { signal })
      .then(data => {
        if (signal.aborted) return;
        const thread = readComments(data.comments, postId);
        setComments(thread);
        onCount(postId, thread.length);
      })
      .catch(() => { if (!signal.aborted) setFailed(true); })
      .finally(() => { if (!signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [postId, revision, retry, onCount, open]);

  const locked = disabled || loading || failed || !!busy;
  async function submit() {
    if (!draft.body.trim() || locked) return;
    setBusy("reply");
    setError("");
    try {
      await writing(async () => {
        const res = await request(`/api/lounge/feed/${postId}/comments`,
          sendJSON({ body: draft.body.trim(), mentions: draft.ids }));
        const comment = commentReceipt(res.comment, postId);
        const next = [...comments.filter(c => c.id !== comment.id), comment];
        setComments(next);
        onCount(postId, next.length);
        draft.clear();
        draft.focus();
      });
    } catch {
      setError("Couldn’t confirm your reply. Your text is here. Check the thread before trying again.");
    } finally {
      setBusy(null);
    }
  }

  async function remove(id: string) {
    if (locked || !confirm("Delete this reply?")) return;
    setBusy("delete");
    setError("");
    try {
      await writing(async () => {
        const result = await request(`/api/lounge/feed/comments/${id}`, { method: "DELETE" });
        if (result.ok !== true) throw new Error("Missing delete confirmation");
        const next = comments.filter(c => c.id !== id);
        setComments(next);
        onCount(postId, next.length);
      });
    } catch {
      setError("Couldn’t confirm deletion. Check the thread before trying again.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="mas-comments" hidden={!open}>
      {loading && <p role="status" className="mas-wall-count">Loading replies…</p>}
      {(failed || error) && <div className="mas-wall-error">
        <p role="alert">{failed ? "Couldn’t refresh replies. Your draft is still here." : error}</p>
        <button type="button" className="mas-chip" disabled={disabled || loading || !!busy}
          onClick={() => { setError(""); setRetry(n => n + 1); }}>Refresh replies</button>
      </div>}
      {comments.map((c) => (
        <div key={c.id} className="mas-comment">
          <Avatar firstName={c.author.firstName} lastName={c.author.lastName} photoUrl={c.author.photoUrl} size={28} />
          <div className="mas-comment-body">
            <div className="mas-comment-head">
              <span className="mas-comment-name">{c.author.firstName} {c.author.lastName}</span>
              <span className="mas-comment-time mas-mono">{timeAgo(c.createdAt)}</span>
            </div>
            <div className="mas-comment-text">
              {renderBodyWithMentions(c.body, roster)}
            </div>
            {(c.author.id === me.id || me.isAdmin) && (
              <button type="button" disabled={locked} onClick={() => remove(c.id)} className="mas-comment-rm">Delete</button>
            )}
          </div>
        </div>
      ))}
      <div className="mas-comment-composer">
        {draft.suggestions(true)}
        <input
          {...draft.attributes}
          aria-label="Write a reply"
          readOnly={busy === "reply"}
          onChange={e => draft.change(e.target)}
          onKeyDown={e => {
            if (draft.handleKey(e)) return;
            if (e.key === "Enter") { e.preventDefault(); void submit(); }
          }}
          placeholder="Reply or tag with @"
        />
        <button type="button" onClick={submit} disabled={locked || !draft.body.trim()}>
          {busy === "reply" ? "Sending…" : "Reply"}
        </button>
      </div>
    </div>
  );
}

// ── Avatar ───────────────────────────────────────────────────────────────
function Avatar({
  firstName, lastName, photoUrl, size = 40,
}: {
  firstName: string;
  lastName: string;
  photoUrl: string | null;
  size?: number;
}) {
  if (photoUrl) {
    return (
      <div className="mas-avatar" style={{ width: size, height: size }}>
        <img src={photoUrl} alt="" />
      </div>
    );
  }
  return (
    <div className="mas-avatar is-fallback" style={{ width: size, height: size, fontSize: size <= 30 ? "0.7rem" : "0.85rem" }}>
      {(firstName[0] + lastName[0]).toUpperCase()}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="mas-wall-empty">
      <h3>No posts yet.</h3>
      <p>Drop a shift handoff, share a save, or post something the next crew needs to know.</p>
    </div>
  );
}

function timeAgo(iso: string): string {
  const d = new Date(iso);
  const sec = Math.floor((Date.now() - d.getTime()) / 1000);
  if (sec < 60) return "just now";
  if (sec < 3600) return `${Math.floor(sec / 60)}m`;
  if (sec < 86400) return `${Math.floor(sec / 3600)}h`;
  if (sec < 604800) return `${Math.floor(sec / 86400)}d`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

// Splits the body on every matching "@First Last" substring and wraps each
// hit in a highlighted span. Mentions are matched by exact display name;
// hand-typed "@John" without the picker stays plain text.
function renderBodyWithMentions(body: string, mentions: { id: string; firstName: string; lastName: string }[]) {
  if (!mentions || mentions.length === 0) return body;
  const names = Array.from(new Set(mentions.map((m) => `@${m.firstName} ${m.lastName}`)));
  if (names.length === 0) return body;
  const escaped = names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const re = new RegExp(`(${escaped.join("|")})`, "g");
  const parts = body.split(re);
  return parts.map((part, i) => {
    const m = mentions.find((mm) => `@${mm.firstName} ${mm.lastName}` === part);
    if (!m) return <span key={i}>{part}</span>;
    return (
      <span key={i} className="mas-mention" title={`Mentioned: ${m.firstName} ${m.lastName}`}>
        {part}
      </span>
    );
  });
}

// ── Styles ───────────────────────────────────────────────────────────────
const WALL_CSS = `
.mas-wall {
  border-radius: var(--mas-r-4);
  border: 1px solid var(--mas-border);
  background: var(--mas-surface-1);
  padding: var(--mas-s-5);
  box-shadow: var(--mas-shadow-2);
}
.mas-wall-head {
  display: flex; align-items: baseline; justify-content: space-between;
  gap: var(--mas-s-3); flex-wrap: wrap;
  margin-bottom: var(--mas-s-4);
}
.mas-wall-kicker {
  display: block;
  color: var(--mas-brand-gold);
  font-family: var(--mas-font-mono);
  font-size: 11px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  font-weight: 600;
}
.mas-wall-title {
  margin: 4px 0 0;
  font-size: 1.55rem;
  letter-spacing: -0.02em;
  font-weight: 700;
  color: var(--mas-ink);
}
.mas-wall-count {
  color: var(--mas-ink-soft);
  font-size: 0.82rem;
  font-weight: 500;
}
.mas-wall-loading {
  margin: var(--mas-s-4) 0 0;
  color: var(--mas-ink-soft);
  font-size: 0.9rem;
}

/* Composer */
.mas-composer {
  margin-top: var(--mas-s-3);
  border-radius: var(--mas-r-3);
  background: var(--mas-surface-well);
  border: 1px solid var(--mas-border);
  padding: var(--mas-s-3) var(--mas-s-4) var(--mas-s-3);
  transition: border-color var(--mas-base) var(--mas-ease);
}
.mas-composer:focus-within {
  border-color: var(--mas-border-focus);
  box-shadow: 0 0 0 3px rgba(240,180,41,0.10);
}
.mas-composer-row {
  display: flex; gap: var(--mas-s-3); align-items: flex-start; position: relative;
}
.mas-composer-input-wrap { flex: 1; position: relative; min-width: 0; }
.mas-composer-textarea {
  width: 100%;
  background: transparent;
  border: 0;
  color: var(--mas-ink);
  padding: 10px 4px 0;
  font-size: 0.98rem;
  line-height: 1.55;
  font-family: var(--mas-font-body);
  outline: none;
  resize: vertical;
  min-height: 56px;
}
.mas-composer-textarea::placeholder { color: var(--mas-ink-soft); }
.mas-composer-media {
  margin-top: var(--mas-s-3);
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: var(--mas-s-2);
}
.mas-composer-media-tile {
  position: relative;
  height: 110px;
  border-radius: var(--mas-r-2);
  overflow: hidden;
  background: var(--mas-surface);
  border: 1px solid var(--mas-border);
}
.mas-composer-media-tile img,
.mas-composer-media-tile video {
  width: 100%; height: 100%; object-fit: cover; display: block;
}
.mas-composer-media-file {
  padding: 12px; color: var(--mas-ink-muted); font-size: 0.82rem;
  display: flex; align-items: center; height: 100%;
}
.mas-composer-media-rm {
  position: absolute; top: 6px; right: 6px;
  width: 22px; height: 22px;
  border-radius: 999px;
  background: rgba(0,0,0,0.7);
  border: 0;
  color: white;
  font-size: 14px;
  cursor: pointer;
  display: flex; align-items: center; justify-content: center;
}
.mas-composer-actions {
  margin-top: var(--mas-s-3);
  padding-top: var(--mas-s-3);
  border-top: 1px solid var(--mas-border);
  display: flex; justify-content: space-between; align-items: center;
  gap: var(--mas-s-3); flex-wrap: wrap;
}
.mas-composer-actions-left {
  display: flex; align-items: center; gap: var(--mas-s-2); flex-wrap: wrap;
}
.mas-composer-actions-right {
  display: flex; align-items: center; gap: var(--mas-s-3);
}
.mas-composer-subject {
  display: inline-flex; align-items: center; gap: var(--mas-s-2);
}
.mas-composer-subject > span {
  color: var(--mas-ink-soft);
  font-family: var(--mas-font-mono);
  font-size: 10.5px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  font-weight: 600;
}
.mas-composer-subject select {
  appearance: none;
  -webkit-appearance: none;
  background: var(--mas-surface);
  color: var(--mas-ink-muted);
  border: 1px solid var(--mas-border);
  border-radius: var(--mas-r-2);
  padding: 7px 30px 7px 12px;
  font-size: 12.5px;
  font-weight: 600;
  font-family: var(--mas-font-body);
  cursor: pointer;
  background-image: linear-gradient(45deg, transparent 50%, currentColor 50%), linear-gradient(135deg, currentColor 50%, transparent 50%);
  background-position: calc(100% - 14px) 50%, calc(100% - 10px) 50%;
  background-size: 4px 4px, 4px 4px;
  background-repeat: no-repeat;
}
.mas-composer-attach {
  background: var(--mas-surface);
  color: var(--mas-brand-gold);
  border: 1px solid color-mix(in srgb, var(--mas-brand-gold) 30%, transparent);
  border-radius: var(--mas-r-2);
  padding: 7px 14px;
  font-size: 12.5px;
  font-weight: 600;
  letter-spacing: 0.04em;
  cursor: pointer;
  font-family: inherit;
  transition: background var(--mas-fast) var(--mas-ease);
}
.mas-composer-attach:hover {
  background: color-mix(in srgb, var(--mas-brand-gold) 10%, var(--mas-surface));
}
.mas-composer-attach:disabled { opacity: 0.6; cursor: wait; }
.mas-composer-hint {
  color: var(--mas-ink-faint); font-size: 11px;
}
.mas-composer-post {
  background: var(--mas-brand-gold);
  color: var(--mas-ink-on-light);
  border: 0;
  border-radius: var(--mas-r-2);
  padding: 9px 18px;
  font-size: 12.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
  font-family: inherit;
  transition: transform var(--mas-fast) var(--mas-ease), filter var(--mas-fast) var(--mas-ease);
}
.mas-composer-post:hover:not(:disabled) { transform: translateY(-1px); filter: brightness(1.06); }
.mas-composer-post:disabled { opacity: 0.45; cursor: not-allowed; }

/* Mention popover */
.mas-mention-pop {
  position: absolute; top: 100%; left: 0; right: 0;
  margin-top: 6px;
  z-index: 30;
  background: var(--mas-surface);
  border: 1px solid var(--mas-border-strong);
  border-radius: var(--mas-r-2);
  box-shadow: var(--mas-shadow-3);
  padding: 4px;
  max-height: 240px;
  overflow-y: auto;
  animation: mas-rise var(--mas-fast) var(--mas-ease-out) both;
}
.mas-mention-pop.is-above {
  top: auto; bottom: 100%; margin-top: 0; margin-bottom: 6px;
}
.mas-mention-pop-item {
  display: block; width: 100%;
  padding: 8px 12px;
  background: transparent;
  border: 0;
  color: var(--mas-ink);
  text-align: left;
  cursor: pointer;
  border-radius: var(--mas-r-1);
  font-family: inherit;
  font-size: 0.88rem;
  font-weight: 500;
  transition: background var(--mas-fast) var(--mas-ease);
}
.mas-mention-pop-item:hover { background: var(--mas-surface-well); color: var(--mas-brand-gold); }

/* Filter chips */
.mas-filter {
  display: flex; flex-wrap: wrap; gap: 6px;
  margin-top: var(--mas-s-4);
  padding-bottom: var(--mas-s-3);
  border-bottom: 1px solid var(--mas-border);
}
.mas-chip {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 5px 11px;
  background: transparent;
  color: var(--mas-ink-soft);
  border: 1px solid var(--mas-border-strong);
  border-radius: var(--mas-r-pill);
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.02em;
  cursor: pointer;
  transition: background var(--mas-fast) var(--mas-ease), color var(--mas-fast) var(--mas-ease), border-color var(--mas-fast) var(--mas-ease);
}
.mas-chip:hover { color: var(--mas-ink); }
.mas-chip.is-active { font-weight: 700; }
.mas-chip-count {
  font-size: 10.5px; opacity: 0.85;
}

/* Pin band */
.mas-wall-pin-band {
  margin-top: var(--mas-s-4);
  padding-bottom: var(--mas-s-2);
}
.mas-wall-pin-band-label {
  color: var(--mas-brand-gold);
  font-family: var(--mas-font-mono);
  font-size: 10.5px;
  letter-spacing: 0.20em;
  text-transform: uppercase;
  font-weight: 600;
}

/* Feed */
.mas-wall-feed {
  margin-top: var(--mas-s-3);
  display: grid;
  gap: var(--mas-s-3);
}
.mas-wall-feed > * { animation: mas-rise var(--mas-base) var(--mas-ease-out) both; }
.mas-wall-feed > *:nth-child(2) { animation-delay: 40ms; }
.mas-wall-feed > *:nth-child(3) { animation-delay: 80ms; }
.mas-wall-feed > *:nth-child(4) { animation-delay: 120ms; }
.mas-wall-feed > *:nth-child(5) { animation-delay: 160ms; }
.mas-wall-feed > *:nth-child(n + 6) { animation-delay: 200ms; }

/* Post card */
.mas-post {
  position: relative;
  border-radius: var(--mas-r-3);
  border: 1px solid var(--mas-border);
  background: var(--mas-surface);
  padding: var(--mas-s-4) var(--mas-s-5) var(--mas-s-4);
  box-shadow: var(--mas-shadow-1);
  transition: border-color var(--mas-base) var(--mas-ease);
}
.mas-post:hover { border-color: var(--mas-border-strong); }
.mas-post.is-pinned {
  border-color: color-mix(in srgb, var(--mas-brand-gold) 35%, transparent);
  background: linear-gradient(180deg, color-mix(in srgb, var(--mas-brand-gold) 6%, var(--mas-surface)) 0%, var(--mas-surface) 60%);
}
.mas-post.is-pinned::before {
  content: ""; position: absolute; left: -1px; top: 14px; bottom: 14px; width: 2px;
  background: var(--mas-brand-gold);
  border-radius: 2px;
}
.mas-post-head {
  display: flex; align-items: center; gap: 12px;
}
.mas-post-byline { flex: 1; min-width: 0; }
.mas-post-name-row {
  display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
}
.mas-post-name {
  color: var(--mas-ink);
  font-size: 0.96rem;
  font-weight: 600;
  letter-spacing: -0.005em;
}
.mas-post-admin {
  display: inline-block;
  padding: 1px 7px;
  border-radius: var(--mas-r-pill);
  background: color-mix(in srgb, var(--mas-brand-gold) 18%, transparent);
  color: var(--mas-brand-gold);
  border: 1px solid color-mix(in srgb, var(--mas-brand-gold) 32%, transparent);
  font-family: var(--mas-font-mono);
  font-size: 9.5px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  font-weight: 600;
}
.mas-post-meta {
  margin-top: 2px;
  color: var(--mas-ink-soft);
  font-size: 0.78rem;
  letter-spacing: 0.01em;
}
.mas-post-pin-badge {
  color: var(--mas-brand-gold);
  font-family: var(--mas-font-mono);
  font-size: 10px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  font-weight: 600;
}
.mas-post-subject {
  display: inline-block;
  margin-top: 12px;
  padding: 3px 10px;
  border: 1px solid;
  border-radius: var(--mas-r-pill);
  font-family: var(--mas-font-mono);
  font-size: 10px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  font-weight: 600;
}
.mas-post-body {
  white-space: pre-wrap;
  margin: 12px 0 0;
  font-size: 0.98rem;
  line-height: 1.6;
  color: var(--mas-ink-muted);
}
.mas-mention {
  color: var(--mas-brand-gold);
  background: color-mix(in srgb, var(--mas-brand-gold) 10%, transparent);
  padding: 1px 6px;
  border-radius: var(--mas-r-1);
  font-weight: 600;
}

/* Post media grid */
.mas-post-media {
  margin-top: 14px;
  display: grid;
  gap: 6px;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
}
.mas-post-media.is-single {
  grid-template-columns: 1fr;
}
.mas-post-media-tile {
  display: block;
  border-radius: var(--mas-r-2);
  overflow: hidden;
  background: var(--mas-surface-well);
  border: 1px solid var(--mas-border);
}
.mas-post-media.is-single .mas-post-media-tile img,
.mas-post-media.is-single .mas-post-media-tile video {
  width: 100%;
  max-height: 520px;
  height: auto;
  object-fit: contain;
  display: block;
}
.mas-post-media:not(.is-single) .mas-post-media-tile img,
.mas-post-media:not(.is-single) .mas-post-media-tile video {
  width: 100%;
  aspect-ratio: 1 / 1;
  object-fit: cover;
  display: block;
}
.mas-post-media-file {
  padding: 16px;
  display: grid; gap: 2px;
}
.mas-post-media-file span {
  color: var(--mas-ink-soft);
  font-family: var(--mas-font-mono);
  font-size: 10px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}
.mas-post-media-file strong {
  color: var(--mas-ink);
  font-size: 0.9rem;
}

/* Post footer */
.mas-post-footer {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid var(--mas-border);
  display: flex; align-items: center; gap: 4px; flex-wrap: wrap;
}
.mas-post-action {
  display: inline-flex; align-items: center; gap: 6px;
  background: transparent;
  border: 0;
  color: var(--mas-ink-soft);
  cursor: pointer;
  padding: 6px 10px;
  border-radius: var(--mas-r-2);
  font-size: 0.82rem;
  font-weight: 500;
  font-family: inherit;
  transition: background var(--mas-fast) var(--mas-ease), color var(--mas-fast) var(--mas-ease);
}
.mas-post-action:hover { background: var(--mas-surface-well); color: var(--mas-ink); }
.mas-post-action.is-active { color: var(--mas-brand-gold); }
.mas-post-action.is-quiet {
  font-size: 11px;
  letter-spacing: 0.10em;
  text-transform: uppercase;
  font-weight: 600;
}
.mas-post-action.is-danger { color: var(--mas-critical); }
.mas-post-action.is-danger:hover { background: color-mix(in srgb, var(--mas-critical) 10%, transparent); }

/* Reactions */
.mas-react { position: relative; display: flex; align-items: center; gap: 8px; }
.mas-react-trigger {
  background: transparent;
  border: 0;
  color: var(--mas-ink-soft);
  cursor: pointer;
  padding: 6px 10px;
  border-radius: var(--mas-r-2);
  font-size: 0.85rem;
  font-weight: 500;
  font-family: inherit;
  transition: background var(--mas-fast) var(--mas-ease), color var(--mas-fast) var(--mas-ease);
}
.mas-react-trigger:hover { background: var(--mas-surface-well); color: var(--mas-ink); }
.mas-react-trigger.is-active { font-size: 1.05rem; }
.mas-react-summary {
  display: flex; gap: 4px;
}
.mas-react-summary span {
  display: inline-flex; align-items: center; gap: 4px;
  background: var(--mas-surface-well);
  border: 1px solid var(--mas-border);
  border-radius: var(--mas-r-pill);
  padding: 3px 9px;
  font-size: 0.78rem;
  color: var(--mas-ink-muted);
}
.mas-react-pop {
  position: absolute;
  top: -50px; left: 0;
  background: var(--mas-surface-well);
  border: 1px solid var(--mas-border-strong);
  border-radius: var(--mas-r-pill);
  padding: 6px 8px;
  display: flex; gap: 4px;
  z-index: 10;
  box-shadow: var(--mas-shadow-3);
  animation: mas-rise var(--mas-fast) var(--mas-ease-out) both;
}
.mas-react-pop-btn {
  background: transparent;
  border: 0;
  font-size: 1.2rem;
  cursor: pointer;
  padding: 3px 7px;
  border-radius: var(--mas-r-1);
  transition: background var(--mas-fast) var(--mas-ease), transform var(--mas-fast) var(--mas-ease);
}
.mas-react-pop-btn:hover { background: rgba(255,255,255,0.06); transform: scale(1.15); }

/* Comments */
.mas-comments {
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px solid var(--mas-border);
  display: grid;
  gap: 10px;
  animation: mas-rise var(--mas-base) var(--mas-ease-out) both;
}
.mas-comment {
  display: flex; gap: 10px;
}
.mas-comment-body {
  flex: 1;
  background: var(--mas-surface-well);
  border-radius: var(--mas-r-3);
  padding: 10px 14px;
  min-width: 0;
}
.mas-comment-head {
  display: flex; align-items: baseline; gap: 8px; justify-content: space-between;
}
.mas-comment-name {
  color: var(--mas-ink);
  font-size: 0.85rem;
  font-weight: 600;
}
.mas-comment-time {
  color: var(--mas-ink-soft);
  font-size: 10.5px;
}
.mas-comment-text {
  margin-top: 4px;
  color: var(--mas-ink-muted);
  font-size: 0.9rem;
  line-height: 1.5;
  white-space: pre-wrap;
}
.mas-comment-rm {
  margin-top: 6px;
  background: transparent;
  border: 0;
  color: var(--mas-ink-faint);
  font-size: 0.72rem;
  cursor: pointer;
  padding: 0;
  font-family: inherit;
}
.mas-comment-rm:hover { color: var(--mas-critical); }
.mas-comment-composer {
  display: flex; gap: 8px; position: relative;
}
.mas-comment-composer input {
  flex: 1;
  background: var(--mas-surface-well);
  border: 1px solid var(--mas-border);
  border-radius: var(--mas-r-2);
  color: var(--mas-ink);
  padding: 10px 14px;
  font-size: 0.9rem;
  outline: none;
  font-family: var(--mas-font-body);
  transition: border-color var(--mas-fast) var(--mas-ease);
}
.mas-comment-composer input:focus { border-color: var(--mas-border-focus); }
.mas-comment-composer input::placeholder { color: var(--mas-ink-soft); }
.mas-comment-composer > button {
  padding: 10px 18px;
  background: var(--mas-brand-gold);
  color: var(--mas-ink-on-light);
  font-weight: 700;
  font-size: 11.5px;
  letter-spacing: 0.10em;
  text-transform: uppercase;
  border-radius: var(--mas-r-2);
  border: 0;
  cursor: pointer;
  font-family: inherit;
  transition: filter var(--mas-fast) var(--mas-ease);
}
.mas-comment-composer > button:hover:not(:disabled) { filter: brightness(1.06); }
.mas-comment-composer > button:disabled { opacity: 0.45; cursor: not-allowed; }

/* Avatar */
.mas-avatar {
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
  border: 1px solid var(--mas-border-strong);
  background: var(--mas-surface-well);
}
.mas-avatar img { width: 100%; height: 100%; object-fit: cover; display: block; }
.mas-avatar.is-fallback {
  display: flex; align-items: center; justify-content: center;
  background: color-mix(in srgb, var(--mas-brand-gold) 14%, transparent);
  border-color: color-mix(in srgb, var(--mas-brand-gold) 30%, transparent);
  color: var(--mas-brand-gold);
  font-weight: 700;
}

/* Empty state */
.mas-wall-empty {
  margin-top: var(--mas-s-4);
  text-align: center;
  padding: var(--mas-s-7) var(--mas-s-5);
  background: var(--mas-surface-well);
  border: 1px dashed var(--mas-border-strong);
  border-radius: var(--mas-r-3);
}
.mas-wall-empty h3 {
  color: var(--mas-ink);
  margin: 0;
  font-size: 1.1rem;
  letter-spacing: -0.015em;
  font-weight: 600;
}
.mas-wall-empty p {
  color: var(--mas-ink-soft);
  font-size: 0.92rem;
  margin: 8px 0 0;
  line-height: 1.55;
}

/* Mobile */
@media (max-width: 720px) {
  .mas-wall { padding: var(--mas-s-4); }
  .mas-wall-title { font-size: 1.3rem; }
  .mas-composer { padding: var(--mas-s-3); }
  .mas-composer-actions {
    flex-direction: column; align-items: stretch;
  }
  .mas-composer-actions-right {
    justify-content: space-between;
  }
  .mas-post { padding: var(--mas-s-4); }
}
/* Search and feedback stay visible while preserving drafts in hidden threads. */
.mas-wall, .mas-wall-feed, .mas-post, .mas-comments, .mas-comment, .mas-comment-composer,
.mas-comment-composer input, .mas-composer-actions-left, .mas-composer-subject, .mas-composer-subject select {
  min-width: 0;
  max-width: 100%;
}
.mas-wall-feed, .mas-comments { grid-template-columns: minmax(0, 1fr); }
.mas-wall .mas-comments[hidden], .mas-wall .mas-post[hidden] { display: none; }
.mas-wall { overflow-wrap: anywhere; }
.mas-wall :is(button, textarea, input, select):focus-visible {
  outline: 2px solid var(--mas-brand-gold);
  outline-offset: 3px;
}
.mas-wall button:disabled { cursor: default; opacity: .58; }
.mas-wall-tools, .mas-wall-results {
  display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
}
.mas-wall-results { justify-content: space-between; margin-top: 12px; }
.mas-wall-tools { margin-top: var(--mas-s-4); }
.mas-wall-tools input {
  min-width: 0; flex: 1 1 15rem; min-height: 44px;
  background: var(--mas-surface-well);
  color: var(--mas-ink);
  border: 1px solid var(--mas-border-strong);
  border-radius: var(--mas-r-2);
  font: inherit; font-size: 1rem;
  padding: 9px 12px;
}
.mas-wall-tools input::placeholder { color: var(--mas-ink-soft); }
.mas-wall .mas-chip.is-active {
  background: var(--mas-brand-gold);
  color: var(--mas-ink-on-light);
  border-color: transparent;
}
.mas-wall .mas-chip { font-size: .82rem; min-height: 36px; }
.mas-wall-error {
  padding: 10px 12px;
  color: var(--mas-ink);
  background: var(--mas-surface-well);
  border-left: 3px solid var(--mas-brand-gold);
  border-radius: var(--mas-r-2);
  font-size: .92rem;
  line-height: 1.45;
  margin: 12px 0;
}
.mas-wall-error p { margin: 0 0 8px; }
.mas-wall .mas-mention-pop-item[aria-selected="true"], .mas-react-pop-btn[aria-pressed="true"] {
  background: color-mix(in srgb, var(--mas-brand-gold) 14%, var(--mas-surface));
  color: var(--mas-brand-gold);
}
.mas-comment-head, .mas-post-head, .mas-react, .mas-react-summary { flex-wrap: wrap; }
.mas-wall .mas-react-summary > span .mas-numeric { border: 0; padding: 0; background: transparent; }
.mas-wall .mas-react-pop {
  top: auto; bottom: calc(100% + 6px); left: 0;
  display: grid; grid-template-columns: repeat(6, 44px);
  border-radius: var(--mas-r-3);
}
.mas-react-pop-btn { min-height: 44px; padding: 0; }
.mas-wall .mas-composer-media-rm { width: 38px; height: 38px; font-size: 1.2rem; }
.mas-post-action, .mas-react-trigger { min-height: 38px; font-size: .88rem; }
.mas-wall .mas-comment-rm { font-size: .82rem; color: var(--mas-ink-muted); }
.mas-wall .mas-post-media { grid-template-columns: repeat(auto-fit, minmax(min(160px, 100%), 1fr)); }
.mas-wall .mas-post-media.is-single { grid-template-columns: minmax(0, 1fr); }
.mas-wall .mas-post-media-tile, .mas-wall .mas-mention-pop { min-width: 0; }
.mas-wall .mas-mention-pop-item { text-align: left; text-transform: none; letter-spacing: normal; }
@media (max-width: 720px), (pointer: coarse) {
  .mas-wall :is(.mas-composer-attach,.mas-composer-post,.mas-chip,.mas-post-action,.mas-react-trigger,
    .mas-mention-pop-item,.mas-comment-rm,.mas-composer-subject select,.mas-comment-composer input) { min-height: 44px; }
  .mas-wall :is(input,textarea,select) { font-size: max(16px, 1rem); }
  .mas-wall .mas-composer-media-rm { width: 44px; height: 44px; }
}
@media (max-width: 720px) {
  .mas-wall .mas-composer-subject { display: grid; width: 100%; }
  .mas-wall .mas-composer-subject select { width: 100%; }
  .mas-wall .mas-composer-hint { display: none; }
  .mas-wall .mas-composer-post, .mas-wall .mas-composer-attach { width: 100%; }
  .mas-wall .mas-react-pop { grid-template-columns: repeat(3, 44px); }
  .mas-wall .mas-comment-composer > button { padding-inline: 11px; }
  .mas-wall .mas-comment-composer input { padding-inline: 9px; }
}
@media (max-width: 420px) {
  .mas-wall, .mas-post, .mas-composer { padding: 12px; }
  .mas-wall .mas-composer-row .mas-avatar { display: none; }
  .mas-wall .mas-post-byline { flex-basis: 60%; }
}
@media (prefers-reduced-motion: reduce) {
  .mas-wall .mas-wall-feed > *, .mas-wall :is(.mas-react-pop,.mas-mention-pop,.mas-comments) { animation: none; }
  .mas-wall :is(.mas-react-pop-btn:hover,.mas-composer-post:hover:not(:disabled)) { transform: none; }
}
`;
