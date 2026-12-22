"use client";

import type { ReactNode } from "react";
import { CartProvider } from "./cart";
import { LiveWebglProvider } from "./live-webgl";
import { PreviewActivityProvider } from "./preview-activity";

export default function LibraryProviders({ children }: { children: ReactNode }) {
  return (
    <CartProvider>
      <LiveWebglProvider>
        <PreviewActivityProvider>{children}</PreviewActivityProvider>
      </LiveWebglProvider>
    </CartProvider>
  );
}
