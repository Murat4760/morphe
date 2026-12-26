"use client";

import { useEffect, useRef, useState } from "react";

import "./enamel-address-plate.css";

export type EnamelAddressPlateProps = {
  number: string;
  street: string;
  className?: string;
};

function useStandaloneReducedMotion() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      const root = rootRef.current?.closest("[data-preview-item]");
      setReduced(query.matches && !root);
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return { reduced, rootRef };
}

export default function EnamelAddressPlate({ number, street, className = "" }: EnamelAddressPlateProps) {
  const { reduced, rootRef } = useStandaloneReducedMotion();
  const streetSize = street.length > 30 ? "long" : street.length > 20 ? "medium" : "short";

  return (
    <div ref={rootRef} className={`eap ${className}`.trim()} data-reduced={reduced || undefined}>
      <span className="eap-plate">
        <span className="eap-screw eap-screw--tl" aria-hidden="true" />
        <span className="eap-screw eap-screw--tr" aria-hidden="true" />
        <span className="eap-screw eap-screw--bl" aria-hidden="true" />
        <span className="eap-screw eap-screw--br" aria-hidden="true" />
        <span className="eap-reflection" aria-hidden="true" />
        <address className="eap-address">
          <span className="eap-number">{number}</span>
          <span className="eap-street" data-size={streetSize}>
            {street}
          </span>
        </address>
      </span>
    </div>
  );
}
