"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import "./colour-in-placemat.css";

type FillMap = Record<string, string>;
type HistoryEntry = { area: string; previous: string | null } | { clear: FillMap };
type Crayon = { id: string; name: string; value: string };

export type ColourInPlacematProps = {
  crayons?: Crayon[];
  initialFills?: FillMap;
  autoDemo?: boolean;
  saveFileName?: string;
  className?: string;
};

const defaultCrayons: Crayon[] = [
  { id: "yellow", name: "Yellow", value: "#f2c200" },
  { id: "blue", name: "Blue", value: "#3291ff" },
  { id: "ink", name: "Black", value: "#14181a" },
  { id: "grey", name: "Grey", value: "#a1a1a1" },
];
const names: Record<string, string> = { cloth: "tablecloth", mat: "placemat", plate: "plate", napkin: "napkin", cup: "cup", bread: "bread" };

export default function ColourInPlacemat({ crayons = defaultCrayons, initialFills = {}, autoDemo = false, saveFileName = "coloured-placemat.png", className = "" }: ColourInPlacematProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const touched = useRef(false);
  const [fills, setFills] = useState(initialFills);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [crayonId, setCrayonId] = useState(crayons[0]?.id ?? "");
  const [last, setLast] = useState("");
  const [status, setStatus] = useState("Pick a crayon, then choose part of the drawing.");
  const [saving, setSaving] = useState(false);
  const crayon = crayons.find((entry) => entry.id === crayonId) ?? crayons[0];

  const paint = (area: string, automatic = false, colour = crayon) => {
    if (!colour) return;
    if (!automatic) touched.current = true;
    if (fills[area] === colour.value) return;
    setHistory((entries) => [...entries, { area, previous: fills[area] ?? null }]);
    setFills((current) => ({ ...current, [area]: colour.value }));
    setLast(`${area}-${Date.now()}`);
    setStatus(`${names[area]} coloured ${colour.name}.`);
  };

  const undo = () => {
    touched.current = true;
    const entry = history.at(-1);
    if (!entry) return;
    setHistory((entries) => entries.slice(0, -1));
    if ("clear" in entry) {
      setFills(entry.clear);
      setStatus("Clear undone.");
    } else {
      setFills((current) => {
        const next = { ...current };
        if (entry.previous) next[entry.area] = entry.previous;
        else delete next[entry.area];
        return next;
      });
      setStatus(`${names[entry.area]} fill undone.`);
    }
  };

  const clear = () => {
    touched.current = true;
    if (!Object.keys(fills).length) return;
    setHistory((entries) => [...entries, { clear: fills }]);
    setFills({});
    setStatus("Drawing cleared.");
  };

  const save = async () => {
    touched.current = true;
    const svg = svgRef.current;
    if (!svg || saving) return;
    setSaving(true);
    setStatus("Saving picture…");
    try {
      const copy = svg.cloneNode(true) as SVGSVGElement;
      copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      copy.setAttribute("width", "960");
      copy.setAttribute("height", "378");
      const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)], { type: "image/svg+xml" }));
      const image = new Image();
      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () => reject(new Error("The drawing could not be read."));
        image.src = url;
      });
      const canvas = document.createElement("canvas");
      canvas.width = 960;
      canvas.height = 378;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas is unavailable.");
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0);
      URL.revokeObjectURL(url);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("The picture file could not be made.");
      const fileUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = fileUrl;
      link.download = saveFileName;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(fileUrl), 500);
      setStatus("Picture saved as a local file.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "The picture could not be saved.");
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    if (!autoDemo) return undefined;
    const blue = crayons.find((entry) => entry.id === "blue") ?? crayons[0];
    const yellow = crayons.find((entry) => entry.id === "yellow") ?? crayons[0];
    const timers = [
      window.setTimeout(() => !touched.current && setCrayonId(blue.id), 400),
      window.setTimeout(() => {
        if (!touched.current) {
          setCrayonId(blue.id);
          setHistory((entries) => [...entries, { area: "mat", previous: null }]);
          setFills((current) => ({ ...current, mat: blue.value }));
          setLast(`mat-${Date.now()}`);
          setStatus("Placemat coloured Blue.");
        }
      }, 820),
      window.setTimeout(() => {
        if (!touched.current) {
          setCrayonId(yellow.id);
          setHistory((entries) => [...entries, { area: "plate", previous: null }]);
          setFills((current) => ({ ...current, plate: yellow.value }));
          setLast(`plate-${Date.now()}`);
          setStatus("Plate coloured Yellow.");
        }
      }, 1260),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [autoDemo, crayons]);

  const region = (area: string) => ({
    className: "cp-region",
    tabIndex: 0,
    role: "button",
    "aria-label": `Colour the ${names[area]} ${crayon?.name ?? ""}`,
    "data-last": last.startsWith(area),
    onClick: () => paint(area),
    onKeyDown: (event: KeyboardEvent<SVGElement>) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        paint(area);
      }
    },
  });

  return (
    <section className={`cp ${className}`.trim()} aria-label="Colour-in placemat">
      <div className="cp-sheet">
        <div className="cp-art-wrap">
          <svg ref={svgRef} className="cp-art" viewBox="0 0 320 126" role="group" aria-label="Line drawing of a laid table that can be coloured">
            <style>{`.cp-region{stroke:#14181a;stroke-width:2}.cp-lines{fill:none;stroke:#14181a;stroke-linecap:round;stroke-linejoin:round;stroke-width:2}.cp-caption{fill:#5c666b;font:700 8px ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase}.cp-paper{fill:#fff}`}</style>
            <rect className="cp-paper" width="320" height="126" rx="8" />
            <path {...region("cloth")} d="M16 22h288v88H16z" fill={fills.cloth ?? "#fff"} />
            <path {...region("mat")} d="M91 39h138v66H91z" fill={fills.mat ?? "#fff"} />
            <path {...region("napkin")} d="M41 48h31l9 56H49z" fill={fills.napkin ?? "#fff"} />
            <circle {...region("plate")} cx="160" cy="72" r="31" fill={fills.plate ?? "#fff"} />
            <path {...region("cup")} d="M246 38h33l-5 36h-23z" fill={fills.cup ?? "#fff"} />
            <ellipse {...region("bread")} cx="160" cy="101" rx="24" ry="9" fill={fills.bread ?? "#fff"} />
            <g className="cp-lines" aria-hidden="true">
              <rect x="16" y="22" width="288" height="88" rx="2" /><rect x="91" y="39" width="138" height="66" rx="2" />
              <circle cx="160" cy="72" r="31" /><circle cx="160" cy="72" r="21" />
              <path d="M41 48h31l9 56H49zM246 38h33l-5 36h-23zm6-11h21m-15 0v11" />
              <ellipse cx="160" cy="101" rx="24" ry="9" />
              <path d="M145 98c6 4 22 4 30 0M54 50v51m-5-49v47m10-47v47m-15-4h15M254 74v17m11-17v17m-17 0h23M205 55c8-7 18-7 25 0m-23 10c6-4 13-4 19 0" />
            </g>
            <text className="cp-caption" x="160" y="14" textAnchor="middle">colour the table</text>
          </svg>
        </div>
        <div className="cp-controls">
          <div className="cp-crayons" role="group" aria-label="Crayons">
            {crayons.map((entry) => (
              <button aria-label={`${entry.name} crayon`} aria-pressed={entry.id === crayon?.id} className="cp-crayon" data-active={entry.id === crayon?.id} key={entry.id} onClick={() => { touched.current = true; setCrayonId(entry.id); setStatus(`${entry.name} crayon selected.`); }} type="button">
                <span aria-hidden="true" style={{ background: entry.value }} />
              </button>
            ))}
          </div>
          <div className="cp-actions">
            <button type="button" onClick={undo} disabled={!history.length}>Undo</button>
            <button type="button" onClick={clear} disabled={!Object.keys(fills).length}>Clear</button>
            <button type="button" onClick={save} disabled={saving}>{saving ? "Saving…" : "Save"}</button>
          </div>
        </div>
        <p className="cp-status" aria-live="polite">{status}</p>
      </div>
    </section>
  );
}
