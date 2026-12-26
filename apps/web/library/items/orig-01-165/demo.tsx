import WovenBorderBand from "./component";

const offsets = [0, 1, 2, 3, 2, 1];
const weaveRows = offsets.map((offset) =>
  Array.from({ length: 18 }, (_, x) => {
    const phase = (x + offset) % 6;
    if (phase < 2) return "A";
    if (phase === 2) return "C";
    return "B";
  }).join(""),
);

const bottomRows = [...weaveRows].reverse();

export default function Demo() {
  return (
    <div className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "18%" }}>
      <section
        aria-label="Woven border sample"
        style={{
          width: "100%",
          height: "100%",
          overflow: "hidden",
          border: "1px solid var(--color-rail, #c9cec8)",
          borderRadius: "1.8cqw",
          background: "var(--color-white, #ffffff)",
          color: "var(--color-ink, #14181a)",
          containerType: "inline-size",
          fontFamily: "var(--font-sans, ui-sans-serif, system-ui, sans-serif)",
          position: "relative",
        }}
      >
        <WovenBorderBand rows={weaveRows} stitchWidth={12} stitchHeight={9} />
        <div style={{ padding: "4cqw 6cqw 3cqw" }}>
          <p
            style={{
              margin: 0,
              color: "var(--color-steel, #5c666b)",
              fontFamily: "var(--font-mono, ui-monospace, monospace)",
              fontSize: "2.5cqw",
              fontWeight: 800,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            Whole motifs only
          </p>
          <h2
            style={{
              margin: "1cqw 0 0",
              fontSize: "6.2cqw",
              fontWeight: 800,
              letterSpacing: "-0.04em",
              lineHeight: 1,
            }}
          >
            A woven edge for any width.
          </h2>
          <p
            style={{
              maxWidth: "76%",
              margin: "1.5cqw 0 0",
              color: "var(--color-steel, #5c666b)",
              fontSize: "3.35cqw",
              fontWeight: 600,
              lineHeight: 1.28,
            }}
          >
            The stitch grid measures the section and repeats only complete geometric motifs.
          </p>
        </div>
        <div style={{ position: "absolute", right: 0, bottom: 0, left: 0 }}>
          <WovenBorderBand rows={bottomRows} stitchWidth={12} stitchHeight={9} />
        </div>
      </section>
    </div>
  );
}
