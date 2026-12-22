"use client";

import { useState, type CSSProperties } from "react";
import { PlayControl, Stage, useReducedMotion } from "@/components/demos/demo-kit";
import { ChartTooltip } from "@/components/demos/vendor/bklit-ui/charts/tooltip/chart-tooltip";
import { Grid } from "@/components/demos/vendor/bklit-ui/charts/grid";
import { Line, LineChart } from "@/components/demos/vendor/bklit-ui/charts/line-chart";
import { XAxis } from "@/components/demos/vendor/bklit-ui/charts/x-axis";

const theme = {
  "--chart-1": "#14181a",
  "--chart-2": "#5c666b",
  "--chart-3": "#c9cec8",
  "--chart-4": "#5c666b",
  "--chart-5": "#14181a",
  "--chart-background": "#ffffff",
  "--chart-foreground": "#14181a",
  "--chart-foreground-muted": "#5c666b",
  "--chart-line-primary": "#14181a",
  "--chart-line-secondary": "#5c666b",
  "--chart-crosshair": "#14181a",
  "--chart-grid": "#c9cec8",
  "--chart-brush-border": "#c9cec8",
  "--chart-tooltip-background": "#ffffff",
  "--chart-tooltip-foreground": "#14181a",
  "--chart-tooltip-muted": "#5c666b",
  "--chart-marker-background": "#eef0ec",
  "--chart-marker-border": "#c9cec8",
  "--chart-marker-foreground": "#14181a",
  "--chart-label": "#5c666b",
  "--chart-scale-mix": "#ffffff",
  "--chart-scale-01": "#eef0ec",
  "--chart-scale-pattern-color": "#ffffff",
  "--chart-indicator-color": "#14181a",
  "--chart-indicator-secondary-color": "#c9cec8",
  "--chart-marker-badge-background": "#14181a",
  "--chart-marker-badge-foreground": "#eef0ec",
  "--chart-segment-background": "rgba(92, 102, 107, 0.08)",
  "--chart-segment-line": "rgba(20, 24, 26, 0.25)",
  "--foreground": "#14181a",
  "--background": "#ffffff",
} as CSSProperties;

const visits = [120, 180, 150, 240, 310, 280, 360, 420, 390, 470, 520, 560];
const signups = [20, 34, 28, 52, 66, 61, 84, 95, 90, 112, 126, 140];
const data = visits.map((v, i) => ({ date: new Date(2026, i, 1), visits: v, signups: signups[i] }));

export default function LineChartDemo() {
  const reduced = useReducedMotion();
  const [run, setRun] = useState(0);
  const animate = run > 0 && !reduced;
  return (
    <Stage controls={<PlayControl reduced={reduced} label={run ? "Replay" : "Play"} onPress={() => setRun((n) => n + 1)} />}>
      <figure className="w-full max-w-xl" style={theme}>
        <LineChart key={run} data={data} aspectRatio="2 / 1" animationDuration={animate ? undefined : 0} margin={{ top: 24, right: 24, bottom: 32, left: 24 }}>
          <Grid horizontal numTicksRows={4} />
          <Line dataKey="visits" animate={animate} />
          <Line dataKey="signups" stroke="var(--chart-line-secondary)" animate={animate} />
          <XAxis numTicks={4} />
          <ChartTooltip />
        </LineChart>
        <figcaption className="mt-2 text-center text-t14 text-steel">Sample data. Move the pointer over the chart.</figcaption>
      </figure>
    </Stage>
  );
}
