"use client";

import TeamTenureBars, { type TenureRole } from "./component";

const roles: TenureRole[] = [
  { role: "Head baker", joinedYear: 2014 },
  { role: "Grill", joinedYear: 2018 },
  { role: "Floor", joinedYear: 2021 },
];

export default function Demo() {
  return (
    <div className="h-full w-full overflow-hidden pb-[18%]">
      <TeamTenureBars roles={roles} currentYear={2026} title="Years across the kitchen" />
    </div>
  );
}
