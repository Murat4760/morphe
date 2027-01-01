import { useReducedMotion } from "motion/react";
import { useCallback, useState } from "react";

export function usePreviewReducedMotion<T extends HTMLElement>() {
  const systemReduced = useReducedMotion();
  const [insidePreview, setInsidePreview] = useState(false);
  const containerRef = useCallback((node: T | null) => {
    setInsidePreview(Boolean(node?.closest("[data-preview-item]")));
  }, []);

  return { containerRef, reduced: Boolean(systemReduced && !insidePreview) };
}
