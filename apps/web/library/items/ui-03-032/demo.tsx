"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { StatusIsland, type IslandTask } from "./component";

function makeTask(id: string, kind: "order" | "bill" | "booking"): IslandTask {
  if (kind === "bill") {
    return { id, status: "running", label: "Printing bill", detail: "Table 6", progress: 0 };
  }
  if (kind === "booking") {
    return { id, status: "running", label: "Holding table", detail: "7.30 pm", progress: 0 };
  }
  return { id, status: "running", label: "Sending order", detail: "Table 4", progress: 0 };
}

export default function Demo() {
  const [tasks, setTasks] = useState<IslandTask[]>(() => [makeTask("order-1", "order")]);
  const rootRef = useRef<HTMLDivElement>(null);
  const timers = useRef(new Set<number>());
  const counter = useRef(1);

  useEffect(() => {
    const active = timers.current;
    return () => {
      for (const timer of active) {
        window.clearInterval(timer);
        window.clearTimeout(timer);
      }
    };
  }, []);

  const update = useCallback((id: string, patch: Partial<IslandTask>) => {
    setTasks((list) => list.map((task) => (task.id === id ? { ...task, ...patch } : task)));
  }, []);

  const remove = useCallback((id: string) => {
    setTasks((list) => list.filter((task) => task.id !== id));
  }, []);

  const run = useCallback((id: string, kind: "order" | "bill" | "booking") => {
    let progress = 0;
    const timer = window.setInterval(() => {
      progress = Math.min(1, progress + 0.028);
      update(id, { progress });
      if (progress >= 1) {
        window.clearInterval(timer);
        timers.current.delete(timer);
        update(id, {
          status: "done",
          progress: undefined,
          detail: undefined,
          label: kind === "bill" ? "Bill printed" : kind === "booking" ? "Table held" : "Order sent",
          action: { label: "Clear", onClick: () => remove(id) },
        });
      }
    }, 180);
    timers.current.add(timer);
  }, [remove, update]);

  useEffect(() => {
    const standaloneReduced =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
      !rootRef.current?.closest("[data-preview-item]");
    if (!standaloneReduced) run("order-1", "order");
  }, [run]);

  const start = useCallback((kind: "order" | "bill" | "booking") => {
    counter.current += 1;
    const id = `${kind}-${counter.current}`;
    setTasks((list) => [...list.slice(-2), makeTask(id, kind)]);
    run(id, kind);
  }, [run]);

  return (
    <div ref={rootRef} className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <style>{`
        .status-island-demo ul[aria-label="Tasks"] {
          width: min(20rem, calc(100cqw - 2rem));
          max-width: calc(100cqw - 2rem);
        }
      `}</style>
      <div className="status-island-demo relative h-full w-full px-[5cqw] pt-[4cqw]">
        <div className="mx-auto max-w-[78cqw] text-center">
          <p className="text-[3.5cqw] leading-[1.2] text-steel">
            Small jobs report here without covering the menu.
          </p>
        </div>
        <div className="mt-[3cqw] flex justify-center gap-[2cqw]">
          <button className="btn h-[8cqw] min-h-[30px] px-[3cqw] text-[3.2cqw]" onClick={() => start("order")} type="button">Send order</button>
          <button className="btn h-[8cqw] min-h-[30px] px-[3cqw] text-[3.2cqw]" onClick={() => start("bill")} type="button">Print bill</button>
          <button className="btn h-[8cqw] min-h-[30px] px-[3cqw] text-[3.2cqw]" onClick={() => start("booking")} type="button">Hold table</button>
        </div>
        <div className="absolute inset-x-0 top-[39cqw] flex justify-center">
          <StatusIsland tasks={tasks} onDismiss={remove} />
        </div>
      </div>
    </div>
  );
}
