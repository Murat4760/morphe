"use client";

import BranchDifferencesTable, { type DifferenceBranch, type DifferenceRow } from "./component";

const branches: DifferenceBranch[] = [
  { id: "harbour", name: "Harbour" },
  { id: "market", name: "Market" },
  { id: "old-town", name: "Old town" },
];

const rows: DifferenceRow[] = [
  { id: "seats", label: "Seats", values: ["48", "56", "34"] },
  { id: "terrace", label: "Terrace", values: ["Street side", "No terrace", "Courtyard"] },
  { id: "parking", label: "Parking", values: ["Street", "Street", "Street"] },
  { id: "booking", label: "Booking", values: ["Recommended", "Recommended", "Recommended"] },
  { id: "late-kitchen", label: "Late kitchen", values: ["22:30", "23:00", "22:00"] },
];

export default function Demo() {
  return (
    <div className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "18%" }}>
      <BranchDifferencesTable branches={branches} rows={rows} autoDemo />
    </div>
  );
}
