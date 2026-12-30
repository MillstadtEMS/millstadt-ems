"use client";

import { ArrowDown, ArrowUp, GripVertical, RotateCcw, Save, Send, Smartphone, Tablet, Monitor, Eye, EyeOff } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { BoardCard, BoardStatusChip } from "./BoardPrimitives";

import { DEFAULT_WIDGETS, DRAFT_KEY, PUBLISHED_KEY, loadLayout, type Density, type WidgetConfig } from "./BoardDashboard";

type Preview = "desktop" | "tablet" | "mobile";

export default function DashboardLayoutEditor() {
  const [widgets, setWidgets] = useState<WidgetConfig[]>(DEFAULT_WIDGETS);
  const [density, setDensity] = useState<Density>("comfortable");
  const [preview, setPreview] = useState<Preview>("desktop");
  const [dragging, setDragging] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => {
      const saved = loadLayout(DRAFT_KEY) ?? loadLayout(PUBLISHED_KEY);
      if (!saved) return;
      setWidgets(saved.widgets);
      setDensity(saved.density);
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const visibleWidgets = useMemo(() => widgets.filter((widget) => widget.visible), [widgets]);

  function move(id: string, direction: -1 | 1) {
    setWidgets((current) => {
      const index = current.findIndex((widget) => widget.id === id);
      const nextIndex = index + direction;
      if (index < 0 || nextIndex < 0 || nextIndex >= current.length) return current;
      const next = [...current];
      const [item] = next.splice(index, 1);
      next.splice(nextIndex, 0, item);
      return next;
    });
  }

  function toggleVisibility(id: string) {
    setWidgets((current) => current.map((widget) => widget.id === id ? { ...widget, visible: !widget.visible } : widget));
  }

  function onDrop(targetId: string) {
    if (!dragging || dragging === targetId) return;
    setWidgets((current) => {
      const from = current.findIndex((widget) => widget.id === dragging);
      const to = current.findIndex((widget) => widget.id === targetId);
      if (from < 0 || to < 0) return current;
      const next = [...current];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
    setDragging(null);
  }

  function save() {
    try {
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify({ widgets, density }));
      setMessage("Draft saved.");
    } catch { setMessage("Unable to save the draft. Check your browser storage settings."); }
  }

  function publish() {
    try {
      const next = JSON.stringify({ widgets, density, publishedAt: new Date().toISOString() });
      window.localStorage.setItem(DRAFT_KEY, next);
      window.localStorage.setItem(PUBLISHED_KEY, next);
      setMessage("Administrator dashboard layout updated in this browser.");
    } catch { setMessage("Unable to apply the layout. Check your browser storage settings."); }
  }

  function reset() {
    setWidgets(DEFAULT_WIDGETS);
    setDensity("comfortable");
    setPreview("desktop");
    setMessage("Defaults shown. Select Use layout to apply them.");
  }

  return (
    <div className="board-layout-editor">
      {message && <div className="board-empty compact" role="status">{message}</div>}
      <div className="board-actions">
        <button type="button" className="board-btn-secondary" onClick={reset}><RotateCcw size={16} aria-hidden="true" />Reset</button>
        <button type="button" className="board-btn-secondary" onClick={save}><Save size={16} aria-hidden="true" />Save draft</button>
        <button type="button" className="board-btn-primary" onClick={publish}><Send size={16} aria-hidden="true" />Use layout</button>
      </div>

      <div className="board-editor-grid">
        <BoardCard>
          <h2 className="board-h2">Dashboard widgets</h2>
          <div className="board-widget-list" style={{ marginTop: 14 }}>
            {widgets.map((widget, index) => (
              <div
                key={widget.id}
                className="board-widget-item"
                draggable
                onDragStart={() => setDragging(widget.id)}
                onDragOver={(event) => event.preventDefault()}
                onDrop={() => onDrop(widget.id)}
              >
                <div className="board-widget-head">
                  <strong><GripVertical size={15} aria-hidden="true" /> {widget.label}</strong>
                  <div className="board-widget-controls">
                    <button type="button" onClick={() => move(widget.id, -1)} aria-label={`Move ${widget.label} up`} disabled={index === 0}><ArrowUp size={15} aria-hidden="true" /></button>
                    <button type="button" onClick={() => move(widget.id, 1)} aria-label={`Move ${widget.label} down`} disabled={index === widgets.length - 1}><ArrowDown size={15} aria-hidden="true" /></button>
                    <button type="button" onClick={() => toggleVisibility(widget.id)} aria-label={`${widget.visible ? "Hide" : "Show"} ${widget.label}`}>
                      {widget.visible ? <Eye size={16} aria-hidden="true" /> : <EyeOff size={16} aria-hidden="true" />}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </BoardCard>

        <BoardCard>
          <div className="board-page-actions" style={{ justifyContent: "space-between" }}>
            <div className="board-appearance">
              <button type="button" aria-pressed={density === "comfortable"} className={density === "comfortable" ? "on" : ""} onClick={() => setDensity("comfortable")}>Comfortable</button>
              <button type="button" aria-pressed={density === "compact"} className={density === "compact" ? "on" : ""} onClick={() => setDensity("compact")}>Compact</button>
            </div>
            <div className="board-appearance">
              <button type="button" aria-pressed={preview === "desktop"} className={preview === "desktop" ? "on" : ""} onClick={() => setPreview("desktop")} title="Desktop preview"><Monitor size={16} aria-hidden="true" /></button>
              <button type="button" aria-pressed={preview === "tablet"} className={preview === "tablet" ? "on" : ""} onClick={() => setPreview("tablet")} title="Tablet preview"><Tablet size={16} aria-hidden="true" /></button>
              <button type="button" aria-pressed={preview === "mobile"} className={preview === "mobile" ? "on" : ""} onClick={() => setPreview("mobile")} title="Mobile preview"><Smartphone size={16} aria-hidden="true" /></button>
            </div>
          </div>

          <div className={`board-preview-frame ${preview}`} style={{ marginTop: 16 }}>
            <div className="board-dashboard-sections" data-density={density}>
              {visibleWidgets.map((widget) => (
                <div key={widget.id} className="board-card">
                  <BoardStatusChip tone={widget.visible ? "accent" : "neutral"}>Visible</BoardStatusChip>
                  <h3 style={{ margin: "10px 0 4px", fontSize: 17 }}>{widget.label}</h3>
                </div>
              ))}
              {visibleWidgets.length === 0 && <div className="board-empty">No widgets visible in this preview.</div>}
            </div>
          </div>
        </BoardCard>
      </div>
    </div>
  );
}
