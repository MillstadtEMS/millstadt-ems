"use client";

import { Fragment, useEffect, useState, type ReactNode } from "react";
import { BoardEmptyState } from "./BoardPrimitives";

export type Density = "comfortable" | "compact";
export const DEFAULT_WIDGETS = [
  { id: "next-meeting", label: "Next meeting", visible: true },
  { id: "action-queue", label: "Action queue", visible: true },
  { id: "referendum", label: "Budget workbook", visible: true },
  { id: "recent-activity", label: "Quick links", visible: true },
];
export type WidgetConfig = typeof DEFAULT_WIDGETS[number];
export const DRAFT_KEY = "board_dashboard_layout_admin_draft";
export const PUBLISHED_KEY = "board_dashboard_layout_published";

export function loadLayout(key: string): { widgets: WidgetConfig[]; density: Density } | null {
  try {
    const value = JSON.parse(window.localStorage.getItem(key) ?? "null");
    if (!Array.isArray(value?.widgets)) return null;
    const widgets: WidgetConfig[] = [];
    for (const item of value.widgets) {
      const known = DEFAULT_WIDGETS.find(({ id }) => id === item?.id);
      if (!known || widgets.some(({ id }) => id === known.id) || typeof item.visible !== "boolean") return null;
      widgets.push({ ...known, visible: item.visible });
    }
    if (widgets.length !== DEFAULT_WIDGETS.length) return null;
    return { widgets, density: value.density === "compact" ? "compact" : "comfortable" };
  } catch { return null; }
}

/** Arrange only the sections the server supplied for the current account. */
export default function BoardDashboard({ editable, sections }: {
  editable: boolean;
  sections: Record<string, ReactNode>;
}) {
  const [layout, setLayout] = useState<ReturnType<typeof loadLayout>>(null);
  useEffect(() => {
    if (!editable) return;
    const id = window.setTimeout(() => setLayout(loadLayout(PUBLISHED_KEY)), 0);
    return () => window.clearTimeout(id);
  }, [editable]);

  const preference = editable ? layout : null;
  const visible = (preference?.widgets ?? DEFAULT_WIDGETS)
    .filter(({ id, visible }) => visible && sections[id]);
  if (!visible.length) {
    return editable
      ? <BoardEmptyState title="No sections visible" actionHref="/board/admin/appearance" actionLabel="Edit dashboard layout" />
      : <BoardEmptyState title="No board items available" actionHref="/board/settings" actionLabel="Account settings" />;
  }
  return (
    <div className="board-dashboard-sections" data-density={preference?.density ?? "comfortable"}>
      {visible.map(({ id }) => <Fragment key={id}>{sections[id]}</Fragment>)}
    </div>
  );
}
