"use client";

import BoardDialog from "./BoardDialog";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Database,
  FileCheck2,
  FileText,
  LayoutDashboard,
  Search,
  Users,
  X,
} from "lucide-react";

export interface BoardCommandItem {
  label: string;
  eyebrow: string;
  href: string;
  keywords?: string;
  adminOnly?: boolean;
  hidden?: boolean;
}

const ICONS: Record<string, typeof Search> = {
  Home: LayoutDashboard,
  Meetings: CalendarDays,
  Briefings: FileCheck2,
  Budget: Database,
  Documents: FileText,
  Administration: Users,
};

export default function BoardSearchPalette({
  items,
  isAdmin,
}: {
  items: BoardCommandItem[];
  isAdmin: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  function dismiss() {
    setOpen(false);
    setQuery("");
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const isCombo = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
      if (isCombo && !document.querySelector(".board-shell dialog[open], .board-session-warning")) {
        event.preventDefault();
        setOpen(true);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((item) => !item.hidden && (!item.adminOnly || isAdmin))
      .filter((item) => {
        if (!q) return true;
        return `${item.label} ${item.eyebrow} ${item.keywords ?? ""}`.toLowerCase().includes(q);
      })
      .slice(0, 9);
  }, [items, isAdmin, query]);

  return (
    <>
      <button type="button" className="board-search-trigger" aria-haspopup="dialog"
        aria-label="Search board pages" aria-keyshortcuts="Control+K Meta+K"
        onClick={(event) => { event.currentTarget.focus({ preventScroll: true }); setOpen(true); }}>
        <Search size={16} aria-hidden="true" />
        <span>Search board pages</span>
        <kbd>Ctrl/⌘ K</kbd>
      </button>

      {open && (
        <BoardDialog id="board-search" label="Search board pages" className="board-command" onDismiss={dismiss}>
          <div className="board-command-search">
            <Search size={18} aria-hidden="true" />
            <input
              aria-label="Filter board pages"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                const first = event.currentTarget.closest("dialog")?.querySelector("a");
                if (event.key === "Enter" && !event.nativeEvent.isComposing) first?.click();
                if (event.key === "ArrowDown" && first) { event.preventDefault(); first.focus(); }
              }}
              placeholder="Search board pages"
            />
            <button type="button" onClick={dismiss} aria-label="Close search">
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <div className="board-command-results">
            {results.length === 0 && <div className="board-empty compact" role="status">Search returned no results.</div>}
            {results.map((item) => {
              const Icon = ICONS[item.eyebrow] ?? Search;
              return (
                <Link key={`${item.href}-${item.label}`} href={item.href} onClick={dismiss} className="board-command-row">
                  <span className="board-command-icon"><Icon size={17} aria-hidden="true" /></span>
                  <span>
                    <strong>{item.label}</strong>
                  </span>
                </Link>
              );
            })}
          </div>
        </BoardDialog>
      )}
    </>
  );
}
