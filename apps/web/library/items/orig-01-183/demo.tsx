"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import DumbwaiterToTop, { type DumbwaiterHandle } from "./component";

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

const courses = [
  ["First", [["Pea soup", "£6"], ["Tomato bread", "£5"], ["Charred leeks", "£7"]]],
  ["Main", [["Sea bass", "£18"], ["Bean stew", "£13"], ["Chicken rice", "£15"], ["Mushroom pie", "£14"]]],
  ["Sweet", [["Fig tart", "£7"], ["Poached pear", "£6"], ["Lemon cake", "£6"]]],
] as const;

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const liftRef = useRef<DumbwaiterHandle>(null);
  const timersRef = useRef<number[]>([]);
  const reduced = useStandaloneReducedMotion(rootRef);

  useEffect(() => {
    if (reduced !== false) return undefined;
    timersRef.current = [
      window.setTimeout(() => liftRef.current?.scrollToSelector(".dwt-course"), 120),
      window.setTimeout(() => liftRef.current?.scrollToTop(), 3000),
    ];
    return () => {
      for (const timer of timersRef.current) window.clearTimeout(timer);
      timersRef.current = [];
    };
  }, [reduced]);

  const stopDemo = () => {
    for (const timer of timersRef.current) window.clearTimeout(timer);
    timersRef.current = [];
  };

  return (
    <div ref={rootRef} className="h-full w-full" onKeyDown={stopDemo} onPointerDown={stopDemo}>
      {reduced !== null && (
        <DumbwaiterToTop ref={liftRef} reducedMotion={reduced}>
          <article className="dwt-page">
            <h2>Tonight</h2>
            <p>Scroll the menu. Ring the small bell when you want the start again.</p>
            {courses.map(([title, rows]) => (
              <section className="dwt-course" key={title}>
                <h3>{title}</h3>
                <ul>
                  {rows.map(([name, price]) => (
                    <li key={name}><span>{name}</span><span>{price}</span></li>
                  ))}
                </ul>
              </section>
            ))}
          </article>
        </DumbwaiterToTop>
      )}
    </div>
  );
}
