import type { BoardGame } from "./rules";

export type Row = { name: string; score: number };
export type Board = { week: Row[]; all: Row[]; typed: boolean; suggestion: string };
export type Posted = Row & { pending: boolean; held: boolean };
export type QueueItem = Row & { id: string; kind: "name" | "score"; game: BoardGame };
export type ListedItem = Row & {
  id: string; game: BoardGame; canRemoveName: boolean; week: boolean; all: boolean;
};
export type Queue = { typed: boolean; typedAllowed: boolean; queue: QueueItem[]; listed: ListedItem[] };
export type Moderation =
  | { action: "approve" | "hide" | "remove"; kind: "name" | "score"; id: string }
  | { action: "switch"; typed: boolean }
  | { action: "undo"; token: string };
