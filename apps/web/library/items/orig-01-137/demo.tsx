"use client";

import PayItForwardBoard from "./component";

export default function Demo() {
  return (
    <div className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "18%" }}>
      <PayItForwardBoard noun="coffee" plural="coffees" defaultCount={3} maxCount={6} autoDemonstrate />
    </div>
  );
}
