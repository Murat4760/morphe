import VenueTimeTranslator from "./component";

const visitorZones = [
  { label: "Los Angeles", timeZone: "America/Los_Angeles" },
  { label: "London", timeZone: "Europe/London" },
  { label: "Sydney", timeZone: "Australia/Sydney" },
];

export default function Demo() {
  return (
    <div className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: 56, background: "#0a0a0a" }}>
      <VenueTimeTranslator
        title="Last check-in"
        instant={Date.UTC(2027, 0, 15, 6, 30)}
        venue={{ label: "Tokyo", timeZone: "Asia/Tokyo" }}
        visitorZones={visitorZones}
      />
    </div>
  );
}
