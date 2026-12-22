"use client";

/**
 * MenuPricing, a coffee subscription priced like a printed restaurant menu:
 * roman-numeral sections, small-caps names, italic tasting notes, dotted
 * leaders running to three size columns. Pick a price and it gets circled in
 * pen; choose how often and how it's ground (a coarseness strip of particles
 * resizes to match) and the order slip on the right totals it.
 *
 * Props: sections ({ numeral, title, items[] }), sizes (column labels),
 * frequencies ({ id, label, note, discount, perMonth }), grinds ({ id, label,
 * level 0..6, whole? }), currencyLabel, house (name / place line).
 * Item: { id, name, origin, notes, prices[] } with one price per size.
 * CSS vars: --fd-mp-paper, --fd-mp-ink, --fd-mp-accent.
 *
 * Browser support: all evergreen browsers.
 * Accessibility: each price is a <button aria-pressed> labelled with item,
 * size and price; frequency and grind are native radio groups; the order slip
 * is a polite live region.
 * Reduced motion: the pen circle appears without drawing, particles snap.
 */
import { useId, useState } from "react";
import "./menu-pricing.css";

export interface MenuItem {
  id: string;
  name: string;
  origin: string;
  notes: string;
  prices: number[];
}
export interface MenuSection {
  numeral: string;
  title: string;
  items: MenuItem[];
}
export interface Frequency {
  id: string;
  label: string;
  note: string;
  discount: number;
  perMonth: number;
}
export interface Grind {
  id: string;
  label: string;
  level: number;
  whole?: boolean;
}

export interface MenuPricingProps {
  sections?: MenuSection[];
  sizes?: string[];
  frequencies?: Frequency[];
  grinds?: Grind[];
  currencyLabel?: string;
  house?: { name: string; line: string; season: string };
  className?: string;
}

const SECTIONS: MenuSection[] = [
  {
    numeral: "I",
    title: "Filter, single origin",
    items: [
      { id: "huila", name: "Huila, La Esperanza", origin: "Colombia · washed · 1,850 m", notes: "Bergamot, black tea, raw honey", prices: [115, 210, 390] },
      { id: "guji", name: "Guji Hambela", origin: "Ethiopia · natural · 2,100 m", notes: "Blueberry, cacao nib, jasmine", prices: [125, 230, 430] },
      { id: "kirinyaga", name: "Kirinyaga AB", origin: "Kenya · washed · 1,700 m", notes: "Blackcurrant, grapefruit, tomato leaf", prices: [135, 250, 470] },
    ],
  },
  {
    numeral: "II",
    title: "Espresso",
    items: [
      { id: "house", name: "Nordhavn House", origin: "Brazil & Guatemala blend", notes: "Hazelnut, milk chocolate, demerara", prices: [99, 185, 340] },
      { id: "huye", name: "Huye Mountain", origin: "Rwanda · washed · seasonal", notes: "Red apple, caramel, a little cola", prices: [120, 220, 410] },
    ],
  },
  {
    numeral: "III",
    title: "Decaf, done properly",
    items: [{ id: "decaf", name: "Sugarcane Decaf", origin: "Colombia · EA process", notes: "Toffee, orange peel, very soft", prices: [110, 200, 370] }],
  },
];

const SIZES = ["250 g", "500 g", "1 kg"];

const FREQS: Frequency[] = [
  { id: "week", label: "Every week", note: "10% off", discount: 0.1, perMonth: 52 / 12 },
  { id: "fortnight", label: "Every two weeks", note: "5% off", discount: 0.05, perMonth: 26 / 12 },
  { id: "month", label: "Every month", note: "menu price", discount: 0, perMonth: 1 },
];

const GRINDS: Grind[] = [
  { id: "whole", label: "Whole bean", level: 6, whole: true },
  { id: "espresso", label: "Espresso", level: 0 },
  { id: "moka", label: "Moka pot", level: 1 },
  { id: "aeropress", label: "AeroPress", level: 2 },
  { id: "v60", label: "V60, pour-over", level: 3 },
  { id: "chemex", label: "Chemex", level: 4 },
  { id: "press", label: "French press", level: 5 },
];

function Particles({ grind }: { grind: Grind }) {
  const n = 14;
  return (
    <span className="fd-mp-parts" aria-hidden="true" data-whole={grind.whole ? "" : undefined}>
      {Array.from({ length: n }, (_, i) => {
        const jitter = ((i * 37) % 7) / 7;
        const size = grind.whole ? 12 : 2 + grind.level * 1.3 + jitter * (1 + grind.level * 0.5);
        return <i key={i} style={{ width: size, height: grind.whole ? size * 0.72 : size, transitionDelay: `${i * 14}ms` }} />;
      })}
    </span>
  );
}

export function MenuPricing({
  sections = SECTIONS,
  sizes = SIZES,
  frequencies = FREQS,
  grinds = GRINDS,
  currencyLabel = "Danish kroner, delivery included across Denmark",
  house = { name: "Kaffe Halden", line: "Roasted Tuesdays in Nordhavn, posted Wednesday", season: "Subscription menu · Autumn 2026" },
  className,
}: MenuPricingProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [pick, setPick] = useState<{ item: string; size: number }>({ item: "huila", size: 1 });
  const [freq, setFreq] = useState(frequencies[1]?.id ?? frequencies[0].id);
  const [grind, setGrind] = useState(grinds[4]?.id ?? grinds[0].id);
  const items = sections.flatMap((s) => s.items);
  const item = items.find((i) => i.id === pick.item) ?? items[0];
  const f = frequencies.find((x) => x.id === freq) ?? frequencies[0];
  const g = grinds.find((x) => x.id === grind) ?? grinds[0];
  const base = item.prices[pick.size];
  const per = Math.round(base * (1 - f.discount));
  const month = Math.round(per * f.perMonth);

  return (
    <section className={`fd-mp${className ? " " + className : ""}`} aria-label={`${house.name} subscription menu`}>
      <div className="fd-mp-paper">
        <header className="fd-mp-head">
          <p className="fd-mp-season">{house.season}</p>
          <h2 className="fd-mp-name">{house.name}</h2>
          <svg className="fd-mp-orn" width="120" height="14" viewBox="0 0 120 14" aria-hidden="true">
            <path d="M0 7h48M72 7h48" stroke="currentColor" strokeWidth=".8" />
            <path d="M60 1.5c3 3 3 8 0 11-3-3-3-8 0-11zM54 7c2-1.6 4-1.6 6 0-2 1.6-4 1.6-6 0zM66 7c-2-1.6-4-1.6-6 0 2 1.6 4 1.6 6 0z" fill="currentColor" />
          </svg>
          <p className="fd-mp-line">{house.line}</p>
        </header>

        <div className="fd-mp-body">
          <div className="fd-mp-menu">
            <div className="fd-mp-sizes" aria-hidden="true">
              {sizes.map((s) => (
                <span key={s}>{s}</span>
              ))}
            </div>
            {sections.map((sec) => (
              <div key={sec.numeral} className="fd-mp-sec">
                <h3 className="fd-mp-sec-t">
                  <span>{sec.numeral}.</span> {sec.title}
                </h3>
                <ul>
                  {sec.items.map((it) => (
                    <li key={it.id} className="fd-mp-item" data-on={it.id === item.id ? "" : undefined}>
                      <div className="fd-mp-row">
                        <span className="fd-mp-iname">{it.name}</span>
                        <span className="fd-mp-dots" aria-hidden="true" />
                        <span className="fd-mp-prices">
                          {it.prices.map((p, si) => {
                            const on = it.id === item.id && si === pick.size;
                            return (
                              <button
                                key={si}
                                type="button"
                                className="fd-mp-p"
                                aria-pressed={on}
                                aria-label={`${it.name}, ${sizes[si]}, ${p} kroner`}
                                onClick={() => setPick({ item: it.id, size: si })}
                              >
                                {p}
                                {on && (
                                  <svg className="fd-mp-circle" viewBox="0 0 60 34" preserveAspectRatio="none" aria-hidden="true">
                                    <path pathLength={1} d="M41 4C30 1 9 3 4 13c-4 9 10 18 28 17s26-8 24-17C54 5 40 2 26 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                                  </svg>
                                )}
                              </button>
                            );
                          })}
                        </span>
                      </div>
                      <p className="fd-mp-notes">
                        <em>{it.notes}.</em> <span>{it.origin}</span>
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <p className="fd-mp-cur">Prices per bag in {currencyLabel}.</p>
          </div>

          <aside className="fd-mp-side" aria-label="Your subscription">
            <fieldset className="fd-mp-fs">
              <legend>How often</legend>
              {frequencies.map((x) => (
                <label key={x.id} className="fd-mp-opt">
                  <input type="radio" name={`${uid}-f`} value={x.id} checked={freq === x.id} onChange={() => setFreq(x.id)} />
                  <span className="fd-mp-radio" aria-hidden="true" />
                  <span className="fd-mp-ol">{x.label}</span>
                  <span className="fd-mp-on">{x.note}</span>
                </label>
              ))}
            </fieldset>

            <fieldset className="fd-mp-fs">
              <legend>Ground for</legend>
              <Particles grind={g} />
              <div className="fd-mp-grinds">
                {grinds.map((x) => (
                  <label key={x.id} className="fd-mp-chip">
                    <input type="radio" name={`${uid}-g`} value={x.id} checked={grind === x.id} onChange={() => setGrind(x.id)} />
                    <span>{x.label}</span>
                  </label>
                ))}
              </div>
              <p className="fd-mp-scale" aria-hidden="true">
                <span>fine</span>
                <span>coarse</span>
              </p>
            </fieldset>

            <div className="fd-mp-slip" aria-live="polite">
              <p className="fd-mp-slip-h">Your order</p>
              <p className="fd-mp-slip-item">
                {item.name}, {sizes[pick.size]}
              </p>
              <p className="fd-mp-slip-meta">
                {f.label.toLowerCase()}, {g.whole ? "whole bean" : `ground for ${g.label.toLowerCase()}`}
              </p>
              <div className="fd-mp-slip-row">
                <span>Per delivery</span>
                <span className="fd-mp-dots" aria-hidden="true" />
                <b>
                  {f.discount > 0 && <s>{base}</s>} kr {per}
                </b>
              </div>
              <div className="fd-mp-slip-row fd-mp-slip-sub">
                <span>About per month</span>
                <span className="fd-mp-dots" aria-hidden="true" />
                <span>kr {month}</span>
              </div>
              <a className="fd-mp-cta" href="#subscribe">
                Subscribe, pause any time
              </a>
              <p className="fd-mp-fine">Skip or swap a coffee until Sunday 23:59 before roast day.</p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
