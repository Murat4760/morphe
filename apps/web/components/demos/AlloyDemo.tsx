"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Stage } from "@/components/demos/demo-kit";

const attrs = (o: Record<string, string>) => o as object;

const toShadowCss = (css: string) =>
  css.replace(/:root/g, ":host").replace(/(^|[\s,{}>+~(])(html|body)(?=[\s,{.:[>+~)])/g, "$1:host");

const OVERRIDES = `
:host { display: block; --brand-primary-1: #14181a; --brand-primary-2: #14181a; --brand-primary-3: #14181a; --font-family-base: var(--font-sans); --font-family-heading: var(--font-sans); background: transparent; }
`;

function Markup() {
  return (
    <div className="padding-16 flex flex-column flex-gap-24">
      <div className="flex flex-wrap flex-gap-12">
        <button type="button" className="button bg-primary-1 border-primary-1 text-white padding-x-16" {...attrs({ commandfor: "alloy-dialog", command: "show-modal" })}>
          Open dialog
        </button>
        <button type="button" className="button bg-raised border-subtle text-primary font-weight-600 padding-x-16" {...attrs({ popovertarget: "alloy-menu" })}>
          Sort: Newest
        </button>
        <div id="alloy-menu" className="menu padding-8 bg-raised border border-subtle rounded-8 shadow-3" {...attrs({ popover: "" })}>
          <a href="#newest" className="a a-color-reset block padding-x-12 padding-y-8 rounded-4 text-body-2 text-primary hover-bg-surface">Newest</a>
          <a href="#oldest" className="a a-color-reset block padding-x-12 padding-y-8 rounded-4 text-body-2 text-secondary hover-bg-surface">Oldest</a>
          <a href="#code" className="a a-color-reset block padding-x-12 padding-y-8 rounded-4 text-body-2 text-secondary hover-bg-surface">By code</a>
        </div>
      </div>

      <div className="tabs">
        <div className="flex flex-gap-24 border-bottom border-subtle">
          <label className="tab padding-y-8 text-body-2 font-weight-600"><input type="radio" name="alloy-demo-tabs" defaultChecked />Evidence</label>
          <label className="tab padding-y-8 text-body-2 font-weight-600"><input type="radio" name="alloy-demo-tabs" />Install</label>
          <label className="tab padding-y-8 text-body-2 font-weight-600"><input type="radio" name="alloy-demo-tabs" />Licence</label>
        </div>
        <div className="panel padding-y-16 text-body-2 text-secondary">Facts are dated and come from each project.</div>
        <div className="panel padding-y-16 text-body-2 text-secondary">Install commands were run once in a scratch project.</div>
        <div className="panel padding-y-16 text-body-2 text-secondary">Every licence belongs to its project.</div>
      </div>

      <dialog id="alloy-dialog" className="dialog bg-raised rounded-8 padding-24" {...attrs({ closedby: "any" })}>
        <p className="text-body-1 text-primary margin-bottom-16">This dialog opens with no script of ours.</p>
        <button type="button" className="button bg-surface border-subtle text-primary padding-x-16" {...attrs({ commandfor: "alloy-dialog", command: "close" })}>
          Close
        </button>
      </dialog>
    </div>
  );
}

export default function AlloyDemo() {
  const host = useRef<HTMLDivElement>(null);
  const [root, setRoot] = useState<ShadowRoot | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let cancelled = false;
    fetch("/demo/alloy.min.css")
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
      .then((css) => {
        if (cancelled) return;
        const sr = el.shadowRoot ?? el.attachShadow({ mode: "open" });
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(toShadowCss(css) + OVERRIDES);
        sr.adoptedStyleSheets = [sheet];
        setRoot(sr);
      })
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Stage>
      <div className="w-full max-w-xl">
        <p className="mb-3 text-t14 text-steel">Open the dialog, open the menu, switch the tabs.</p>
        <div ref={host} className="min-h-64 rounded-card border border-rail bg-white" />
        {failed && <p className="mt-3 text-t16">This demo could not load its stylesheet.</p>}
        {root && createPortal(<Markup />, root as unknown as Element)}
      </div>
    </Stage>
  );
}
