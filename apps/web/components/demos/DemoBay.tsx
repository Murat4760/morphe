"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";

const loading = () => <div className="min-h-[360px]" aria-busy="true" />;
const load = (importer: () => Promise<{ default: ComponentType }>) => dynamic(importer, { ssr: false, loading });

const demos: Record<string, ComponentType> = {
  "UI-01": load(() => import("@/components/demos/TextEffectDemo")),
  "UI-03": load(() => import("@/components/demos/ToolApprovalDemo")),
  "UI-10": load(() => import("@/components/demos/ShiftCardDemo")),
  "UI-11": load(() => import("@/components/demos/GlobeDemo")),
  "ENG-01": load(() => import("@/components/demos/AnimeGridDemo")),
  "ENG-02": load(() => import("@/components/demos/DriverTourDemo")),
  "UI-05": load(() => import("@/components/demos/LineChartDemo")),
  "UI-06": load(() => import("@/components/demos/AnimatedRaysDemo")),
  "UI-07": load(() => import("@/components/demos/CardSplitAccordionDemo")),
  "ANIM-01": load(() => import("@/components/demos/ThinkingOrbDemo")),
  "ANIM-03": load(() => import("@/components/demos/RingDemo")),
  "UI-13": load(() => import("@/components/demos/HoverImgDemo")),
  "UI-14": load(() => import("@/components/demos/CounterDemo")),
  "UI-15": load(() => import("@/components/demos/MagneticDockDemo")),
  "UI-16": load(() => import("@/components/demos/DitherDemo")),
  "UI-17": load(() => import("@/components/demos/DiffReviewDemo")),
  "CSS-02": load(() => import("@/components/demos/AlloyDemo")),
};

export default function DemoBay({ id }: { id: string }) {
  const Demo = demos[id];
  return Demo ? <Demo /> : <p className="py-6 text-t16 text-steel">No demo is wired for this kit.</p>;
}
