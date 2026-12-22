"use client";

import { CalendarDays, UserRound, Users } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import WizardExpandable, { type WizardStep } from "./component";

function ChoiceRow({ label, values }: { label: string; values: string[] }) {
  return (
    <fieldset>
      <legend className="text-[3.4cqw] font-semibold leading-[1.2]">{label}</legend>
      <div className="mt-[1cqw] flex flex-wrap gap-[1.2cqw]">
        {values.map((value, index) => (
          <label className="inline-flex min-h-[6.5cqw] cursor-pointer items-center rounded-[1.3cqw] border-[0.35cqw] border-ink px-[2cqw] text-[3.3cqw] font-semibold leading-none has-[:checked]:bg-ink has-[:checked]:text-paper has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ink" key={value}>
            <input className="sr-only" defaultChecked={index === 0} name={label} type="radio" />
            {value}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const steps: WizardStep[] = [
  {
    id: "party",
    title: "Party",
    description: "Choose seats for tonight.",
    icon: <Users />,
    content: <ChoiceRow label="Guests" values={["2 guests", "3 guests", "4 guests"]} />,
  },
  {
    id: "time",
    title: "Time",
    description: "Kitchen open until 10.30 pm.",
    icon: <CalendarDays />,
    content: <ChoiceRow label="Arrival" values={["7.00 pm", "8.00 pm", "9.00 pm"]} />,
  },
  {
    id: "details",
    title: "Details",
    description: "We call only if your table changes.",
    icon: <UserRound />,
    content: (
      <div>
        <label className="block text-[3.4cqw] font-semibold leading-[1.2]" htmlFor="wizard-phone">Phone number</label>
        <input autoComplete="tel" className="mt-[1cqw] h-[8cqw] w-full rounded-[1.4cqw] border-[0.35cqw] border-ink bg-white px-[2cqw] text-[3.5cqw]" defaultValue="020 7946 0018" id="wizard-phone" inputMode="tel" name="phone" type="tel" />
      </div>
    ),
  },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const standaloneReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches && !root.closest("[data-preview-item]");
    if (standaloneReduced) {
      setActive("time");
      setExpanded(true);
      return undefined;
    }
    const timer = window.setTimeout(() => {
      setActive("time");
      setExpanded(true);
    }, 500);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div ref={rootRef} className="@container wizard-demo relative h-full w-full overflow-hidden bg-paper text-ink">
      <style>{`
        .wizard-demo [role="tab"] {
          min-height: 8.5cqw !important; gap: 1.2cqw !important;
          padding: 1cqw 1.7cqw !important; font-size: 3.3cqw !important;
        }
        .wizard-demo [role="tab"] > div {
          width: 4.2cqw !important; height: 4.2cqw !important;
          font-size: 2.4cqw !important;
        }
        .wizard-demo [role="tab"] span { font-size: 3.3cqw !important; line-height: 1.1 !important; }
        .wizard-demo [class*="px-(--toolbar-gutter)"] { padding: 0 1.2cqw 1.2cqw !important; }
        .wizard-demo [class*="rounded-t-none"] { padding: 2cqw 2.2cqw 1.2cqw !important; }
        .wizard-demo [role="tabpanel"] { padding-bottom: 0.5cqw !important; }
        .wizard-demo [role="tabpanel"] > * + * { margin-top: 1.5cqw !important; }
        .wizard-demo [role="tabpanel"] > div:first-child > * + * { margin-top: 0.7cqw !important; }
        .wizard-demo [role="tabpanel"].space-y-4 > :not([hidden]) ~ :not([hidden]) { margin-top: 1.5cqw !important; margin-block-start: 1.5cqw !important; }
        .wizard-demo [role="tabpanel"] .space-y-2 > :not([hidden]) ~ :not([hidden]) { margin-top: 0.7cqw !important; margin-block-start: 0.7cqw !important; }
        .wizard-demo [role="tabpanel"] h3 { font-size: 4.2cqw !important; line-height: 1.1 !important; margin: 0 !important; }
        .wizard-demo [role="tabpanel"] p { margin: 0 !important; }
        .wizard-demo [role="tabpanel"] fieldset { margin: 0 !important; padding: 0 !important; border-width: 0 !important; }
        .wizard-demo [role="tabpanel"] legend { padding: 0 !important; }
        .wizard-demo [role="tabpanel"] .pt-1 { padding-top: 0.5cqw !important; }
        .wizard-demo [role="tabpanel"] p { font-size: 3.3cqw !important; line-height: 1.2 !important; }
        .wizard-demo [role="tabpanel"] fieldset[aria-label="Wizard navigation"] { gap: 1.2cqw !important; }
        .wizard-demo [role="tabpanel"] fieldset[aria-label="Wizard navigation"] button {
          min-height: 6.5cqw !important; height: 6.5cqw !important;
          padding: 0 1.6cqw !important; border-radius: 1.4cqw !important; font-size: 3.2cqw !important;
        }
      `}</style>
      <div className="absolute inset-x-0 bottom-14 top-0 flex items-center justify-center px-[4cqw]">
        <WizardExpandable
          activeStep={active}
          className="w-[92cqw] max-w-none px-0"
          completeLabel="Hold table"
          expanded={expanded}
          onActiveStepChange={setActive}
          onExpandedChange={setExpanded}
          steps={steps}
        />
      </div>
    </div>
  );
}
