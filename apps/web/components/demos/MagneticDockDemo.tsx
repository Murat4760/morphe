"use client";

import { BookOpen, FileText, Home, Search, Tag } from "lucide-react";
import { Stage } from "@/components/demos/demo-kit";
import { MagneticDock } from "@/components/demos/vendor/componentry/magnetic-dock";

const icon = "size-6 text-ink";
const items = [
  { id: "home", label: "Home", icon: <Home className={icon} />, isActive: true },
  { id: "kits", label: "Kits", icon: <Tag className={icon} /> },
  { id: "refs", label: "References", icon: <BookOpen className={icon} /> },
  { id: "skills", label: "Skills", icon: <FileText className={icon} /> },
  { id: "search", label: "Search", icon: <Search className={icon} /> },
];

export default function MagneticDockDemo() {
  return (
    <Stage>
      <div className="flex w-full flex-col items-center gap-8 pt-20">
        <MagneticDock items={items} iconSize={48} variant="solid" />
        <p className="text-t14 text-steel">Move the pointer along the dock.</p>
      </div>
    </Stage>
  );
}
