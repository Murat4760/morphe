"use client";

import { useEffect } from "react";
import OpenRolesList, { useOpenRolesState, type OpenRole } from "./component";

const roles: OpenRole[] = [
  {
    id: "grill-cook",
    title: "Grill cook",
    area: "Kitchen",
    shift: "Tue–Sat evenings",
    hoursPerWeek: 36,
    details: ["Prep, grill and close.", "Team meal each shift.", "Start in January."],
    email: "jobs@example.com",
  },
  {
    id: "floor-host",
    title: "Floor host",
    area: "Floor",
    shift: "Fri–Sun lunch",
    hoursPerWeek: 18,
    details: ["Welcome and seat guests.", "Take card payments.", "Start in February."],
    email: "jobs@example.com",
  },
];

export default function Demo() {
  const rolesState = useOpenRolesState();
  const { toggleRole } = rolesState;

  useEffect(() => {
    const timers = [
      window.setTimeout(() => toggleRole("grill-cook"), 420),
      window.setTimeout(() => toggleRole("floor-host"), 1020),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [toggleRole]);

  return <OpenRolesList roles={roles} openId={rolesState.openId} onToggleRole={rolesState.toggleRole} />;
}
