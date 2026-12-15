interface Person {
  id: string;
  firstName: string;
  lastName: string;
}
interface Author extends Person {
  certification: string | null;
  position: string | null;
  photoUrl: string | null;
  isAdmin: boolean;
}
export interface Reaction { userId: string; kind: string; firstName: string; lastName: string }
export interface Post {
  id: string;
  author: Author;
  body: string;
  subject: string | null;
  mentions: Person[];
  media: { url: string; kind: "image" | "video" | "file"; name?: string }[];
  pinned: boolean;
  highlighted: boolean;
  savedByMe: boolean;
  reactions: Reaction[];
  commentCount: number;
  createdAt: string;
  updatedAt: string;
}
export interface WallComment {
  id: string;
  postId: string;
  author: Author;
  body: string;
  createdAt: string;
}

function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object";
}
function person(value: unknown): value is Person {
  return record(value) && typeof value.id === "string" && typeof value.firstName === "string" && typeof value.lastName === "string";
}
function validBody(value: unknown): value is Record<string, unknown> {
  return record(value) && typeof value.id === "string" && !!value.id && person(value.author)
    && typeof value.body === "string" && typeof value.createdAt === "string";
}
function isPost(value: unknown): value is Post {
  return validBody(value) && typeof value.pinned === "boolean" && typeof value.savedByMe === "boolean"
    && Array.isArray(value.mentions) && value.mentions.every(person)
    && Array.isArray(value.media) && value.media.every(m => record(m) && typeof m.url === "string")
    && Array.isArray(value.reactions) && value.reactions.every(r => record(r) && typeof r.kind === "string")
    && typeof value.commentCount === "number";
}

// A server error, empty response or expired session must never clear a draft.
export async function wallJSON(response: Response): Promise<Record<string, unknown>> {
  if (!response.ok) throw new Error("Wall request failed");
  const data: unknown = await response.json();
  if (!record(data)) throw new Error("Missing wall response");
  return data;
}

export function postReceipt(value: unknown, expectedId?: string): Post {
  if (!isPost(value) || (expectedId && value.id !== expectedId)) throw new Error("Missing post");
  return value;
}
export function commentReceipt(value: unknown, postId: string): WallComment {
  if (!validBody(value) || value.postId !== postId) throw new Error("Missing reply");
  return value as unknown as WallComment;
}

export function readPosts(value: unknown): Post[] {
  if (!Array.isArray(value) || !value.every(isPost)) throw new Error("Missing feed");
  return value;
}
export function readComments(value: unknown, postId: string): WallComment[] {
  if (!Array.isArray(value)) throw new Error("Missing replies");
  return value.map(comment => commentReceipt(comment, postId));
}
export function readRoster(value: unknown): Person[] {
  if (!Array.isArray(value) || !value.every(person)) throw new Error("Missing crew");
  return value;
}

function normalize(text: string) {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

// Filter only what this user has already loaded from the wall.
export function matchingPosts(posts: Post[], query: string, topic: string | null, savedOnly: boolean) {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  return posts.filter(p => {
    if ((savedOnly && !p.savedByMe) || (topic && p.subject !== topic)) return false;
    if (!words.length) return true;
    const haystack = normalize([p.author.firstName, p.author.lastName, p.body, p.subject,
      ...p.media.map(m => m.name)].join(" "));
    return words.every(word => haystack.includes(word));
  });
}

export function postReady(text: string, count: number, posting: boolean, uploading: boolean) {
  return !posting && !uploading && (text.trim().length > 0 || count > 0);
}

export function mentionAt(text: string, caret: number) {
  const before = text.slice(0, caret);
  const match = before.match(/(?:^|\s)@([^\s@]{0,30})$/);
  return match ? { start: before.lastIndexOf("@"), end: caret, query: normalize(match[1]) } : null;
}

export function matchCrew(members: Person[], query: string) {
  return members.filter(m => normalize(m.firstName + " " + m.lastName).includes(query)).slice(0, 6);
}
