"use client";

import "@/components/demos/HoverImgDemo.css";
import { Stage } from "@/components/demos/demo-kit";
import { HoverImg } from "@/components/demos/vendor/obsidian-ui/hover-img";

const projects = [
  { title: "Shelf A", label: "Paper plate", imageSrc: "/demo/plate-a.svg" },
  { title: "Shelf B", label: "Ink plate", imageSrc: "/demo/plate-b.svg" },
  { title: "Shelf C", label: "Yellow plate", imageSrc: "/demo/plate-c.svg" },
  { title: "Shelf D", label: "Framed plate", imageSrc: "/demo/plate-d.svg" },
];

export default function HoverImgDemo() {
  return (
    <Stage>
      <div className="flex w-full flex-col items-center gap-4">
        <p className="text-t14 text-steel">Move the pointer over a row.</p>
        <div className="demo-hoverimg w-full max-w-xl">
          <HoverImg projects={projects} isContained compact />
        </div>
      </div>
    </Stage>
  );
}
