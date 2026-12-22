import type { HTMLAttributes, ReactNode } from "react";

import "./glass-caption.css";

export interface GlassCaptionProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export default function GlassCaption({ children, className = "", ...props }: GlassCaptionProps) {
  return (
    <div className={`glass-caption${className ? ` ${className}` : ""}`} {...props}>
      {children}
    </div>
  );
}
