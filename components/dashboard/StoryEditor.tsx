"use client";
// Love story chapters: reorder by dragging (computer) or arrows (anywhere), duplicate, remove, and edit each one.
import { useState } from "react";
import { photoSide, type StoryChapter } from "@/lib/wedding";
import { Area, PhotoPicker, Text } from "./fields";
import { Icon } from "./icons";

type Props = { items: StoryChapter[]; onChange: (v: StoryChapter[]) => void; uploadsEnabled: boolean };

const SIDES = [
  { value: "auto", label: "Alternate" },
  { value: "left", label: "Photo left" },
  { value: "right", label: "Photo right" },
] as const;

export default function StoryEditor({ items, onChange, uploadsEnabled }: Props) {
  const [open, setOpen] = useState<number | null>(null);
  const [drag, setDrag] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);

  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length || from === to) return;
    const next = [...items];
    const [x] = next.splice(from, 1);
    next.splice(to, 0, x);
    onChange(next);
    setOpen((o) => (o === from ? to : o === null ? o : from < o && to >= o ? o - 1 : from > o && to <= o ? o + 1 : o));
  };
  const set = (i: number, patch: Partial<StoryChapter>) => onChange(items.map((c, j) => (j === i ? { ...c, ...patch } : c)));
  const remove = (i: number) => {
    if (!window.confirm(`Remove “${items[i].title || `Chapter ${i + 1}`}”?`)) return;
    onChange(items.filter((_, j) => j !== i));
    setOpen((o) => (o === i ? null : o !== null && o > i ? o - 1 : o));
  };
  const duplicate = (i: number) => { const next = [...items]; next.splice(i + 1, 0, { ...items[i] }); onChange(next); setOpen(i + 1); };
  const add = () => { onChange([...items, { when: "", title: "", text: "", image: "" }]); setOpen(items.length); };

  return (
    <div className="db-field">
      <div className="db-objs-head">
        <span className="db-label">Chapters <em>({items.length})</em></span>
        {items.length > 1 && (
          <button type="button" className="db-linkbtn" onClick={() => { onChange([...items].reverse()); setOpen(null); }}>Reverse order</button>
        )}
      </div>
      <p className="db-hint">Drag a chapter to change the sequence (or use the arrows). Tap a chapter to edit it. The site shows them top to bottom in this order.</p>

      <ol className="db-story">
        {items.map((c, i) => {
          const side = photoSide(c, i);
          const isOpen = open === i;
          return (
            <li key={i} draggable={!isOpen}
              className={`db-story-row ${isOpen ? "is-open" : ""} ${drag === i ? "is-drag" : ""} ${over === i && drag !== null && drag !== i ? (drag < i ? "is-over-after" : "is-over-before") : ""}`}
              onDragStart={(e) => { setDrag(i); e.dataTransfer.effectAllowed = "move"; }}
              onDragOver={(e) => { e.preventDefault(); setOver(i); }}
              onDragLeave={() => setOver((o) => (o === i ? null : o))}
              onDrop={(e) => { e.preventDefault(); if (drag !== null) move(drag, i); setDrag(null); setOver(null); }}
              onDragEnd={() => { setDrag(null); setOver(null); }}>
              <div className="db-story-head">
                <span className="db-layout-grip" aria-hidden>⋮⋮</span>
                <span className="db-layout-num">{i + 1}</span>
                <button type="button" className="db-story-main" onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen}>
                  <span className={`db-story-thumb ${side === "right" ? "is-right" : ""}`}>
                    {c.image ? <img src={c.image} alt="" loading="lazy" /> : <span>No photo</span>}
                  </span>
                  <span className="db-story-text">
                    <span className="db-story-when">{c.when || "No date yet"}</span>
                    <strong>{c.title || `Chapter ${i + 1}`}</strong>
                    <small>{c.text ? c.text : <em>No story written yet</em>}</small>
                  </span>
                  <span className="db-story-chev" aria-hidden><Icon name="chevron" size={16} /></span>
                </button>
                <span className="db-rowtools db-story-tools">
                  <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} aria-label="Move up" title="Move up"><Icon name="up" size={16} /></button>
                  <button type="button" onClick={() => move(i, i + 1)} disabled={i === items.length - 1} aria-label="Move down" title="Move down"><Icon name="down" size={16} /></button>
                  <button type="button" className="db-story-extra" onClick={() => duplicate(i)} aria-label="Duplicate" title="Duplicate"><Icon name="copy" size={16} /></button>
                  <button type="button" className="db-danger db-story-extra" onClick={() => remove(i)} aria-label="Remove" title="Remove"><Icon name="trash" size={16} /></button>
                </span>
              </div>
              {isOpen && (
                <div className="db-obj-body">
                  <div className="db-grid db-grid-2">
                    <Text label="When" value={c.when} onChange={(v) => set(i, { when: v })} hint="e.g. June 2019, or “Not long after”" />
                    <Text label="Title" value={c.title} onChange={(v) => set(i, { title: v })} />
                    <div className="db-wide"><Area label="Story" value={c.text} onChange={(v) => set(i, { text: v })} rows={4} /></div>
                    <PhotoPicker label="Photo" value={c.image} onChange={(v) => set(i, { image: v })} enabled={uploadsEnabled} maxEdge={1600} prefer="portrait" />
                    {/* more photos: the frame on the site turns through them after the main one */}
                    {(c.images ?? []).map((src, k) => (
                      <div key={k} className="db-field">
                        <PhotoPicker label={`More photo ${k + 2}`} value={src} enabled={uploadsEnabled} maxEdge={1600} prefer="portrait"
                          onChange={(v) => set(i, { images: (c.images ?? []).map((x, j) => (j === k ? v : x)) })} />
                        <button type="button" className="db-linkbtn" onClick={() => set(i, { images: (c.images ?? []).filter((_, j) => j !== k) })}>Remove this photo</button>
                      </div>
                    ))}
                    <div className="db-wide">
                      <button type="button" className="db-add" onClick={() => set(i, { images: [...(c.images ?? []), ""] })}>+ Add another photo</button>
                      <small className="db-hint"> Chapters with more than one photo fade between them on the site.</small>
                    </div>
                    <label className="db-field">
                      <span className="db-label">Photo side</span>
                      <select value={c.side ?? "auto"} onChange={(e) => set(i, { side: e.target.value as StoryChapter["side"] })}>
                        {SIDES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                      </select>
                      <small className="db-hint">“Alternate” switches sides from chapter to chapter — this one shows its photo on the {side}.</small>
                    </label>
                  </div>
                  <div className="db-story-actions">
                    <button type="button" className="db-btn db-btn-ghost" onClick={() => duplicate(i)}><Icon name="copy" size={15} />Duplicate</button>
                    <button type="button" className="db-btn db-btn-ghost db-story-remove" onClick={() => remove(i)}><Icon name="trash" size={15} />Remove</button>
                    <button type="button" className="db-btn db-btn-primary" onClick={() => setOpen(null)}>Done</button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <button type="button" className="db-add" onClick={add}>+ Add chapter</button>
    </div>
  );
}
