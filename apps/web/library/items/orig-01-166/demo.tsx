import EnamelAddressPlate from "./component";

export default function Demo() {
  return (
    <div className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "18%" }}>
      <section
        aria-label="Address plate sample"
        style={{
          display: "grid",
          width: "100%",
          height: "100%",
          placeItems: "center",
          overflow: "hidden",
          border: "1px solid var(--color-rail, #c9cec8)",
          borderRadius: "1.8cqw",
          background: "var(--color-paper, #eef0ec)",
          color: "var(--color-ink, #14181a)",
          containerType: "inline-size",
          fontFamily: "var(--font-sans, ui-sans-serif, system-ui, sans-serif)",
        }}
      >
        <div
          style={{
            display: "grid",
            width: "82%",
            justifyItems: "center",
            padding: "4cqw 5cqw",
            border: "1px solid var(--color-rail, #c9cec8)",
            borderRadius: "1.5cqw",
            background: "var(--color-white, #ffffff)",
          }}
        >
          <div style={{ width: "78%" }}>
            <EnamelAddressPlate number="18" street="Mill lane" />
          </div>
          <div
            style={{
              display: "grid",
              justifyItems: "center",
              marginTop: "3cqw",
              textAlign: "center",
            }}
          >
            <p
              style={{
                margin: 0,
                fontSize: "3.45cqw",
                fontWeight: 750,
                lineHeight: 1.2,
              }}
            >
              Two minutes from the market square
            </p>
            <p
              style={{
                margin: "0.8cqw 0 0",
                color: "var(--color-steel, #5c666b)",
                fontSize: "2.8cqw",
                fontWeight: 650,
                lineHeight: 1.2,
              }}
            >
              Ring the bell at the side gate
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
