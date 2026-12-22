"use client";

import {
  AnimatePresence,
  MotionConfig,
  motion,
} from "motion/react";
import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  Circle,
  CommandIcon,
  Crosshair,
  Download,
  Inbox,
  Menu,
  MessageCircle,
} from "lucide-react";

export type TooltipItem = {
  icon: ReactNode;
  label: string;
  labelHasKeyword?: (string | ReactNode)[] | false;
  hasBadge?: boolean;
};

interface TooltipNavbarProps {
  items: TooltipItem[];
  tooltipDelay?: number;
  /** Controlled active item for demos and coordinated navigation surfaces. */
  activeIndex?: number | null;
}

const DEFAULT_ITEMS: TooltipItem[] = [
  {
    icon: <MessageCircle className="h-full w-full" />,
    label: "Comment",
    labelHasKeyword: ["C"],
    hasBadge: false,
  },
  {
    icon: <Inbox className="h-full w-full" />,
    label: "Inbox",
    labelHasKeyword: ["I"],
    hasBadge: true,
  },
  {
    icon: <Circle className="h-full w-full" />,
    label: "Record",
    labelHasKeyword: ["R"],
    hasBadge: false,
  },
  {
    icon: <Crosshair className="h-full w-full" />,
    label: "Focus Mode",
    labelHasKeyword: ["F"],
    hasBadge: false,
  },
  {
    icon: <Download className="h-full w-full" />,
    label: "Share",
    labelHasKeyword: ["S"],
    hasBadge: false,
  },
  {
    icon: <Menu className="h-full w-full" />,
    label: "Menu",
    labelHasKeyword: ["M"],
    hasBadge: false,
  },
];

export const TooltipNavbar = ({
  items = DEFAULT_ITEMS,
  tooltipDelay = 300,
  activeIndex: controlledIndex,
}: TooltipNavbarProps) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [coords, setCoords] = useState({ clipPath: "", translateX: 0 });
  const [inLibraryPreview, setInLibraryPreview] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const measureRefs = useRef<(HTMLDivElement | null)[]>([]);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const [isEntering, setIsEntering] = useState(true);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const controlled = controlledIndex !== undefined;
  const activeIndex = controlled ? controlledIndex : hoveredIndex;

  const calculatePosition = (index: number) => {
    const activeLabel = measureRefs.current[index];
    const activeIcon = buttonRefs.current[index];

    if (!activeLabel || !activeIcon) return null;

    const labelLeft = activeLabel.offsetLeft;
    const labelWidth = activeLabel.offsetWidth;
    const labelCenter = labelLeft + labelWidth / 2;

    const iconLeft = activeIcon.offsetLeft;
    const iconWidth = activeIcon.offsetWidth;
    const iconCenter = iconLeft + iconWidth / 2;

    const totalWidth = measureRefs.current.reduce(
      (acc, el) => acc + (el?.offsetWidth || 0),
      0
    );

    if (!totalWidth) return null;

    const cLeft = (labelLeft / totalWidth) * 100;
    const cRight = 100 - ((labelLeft + labelWidth) / totalWidth) * 100;

    return {
      clipPath: `inset(0 ${cRight}% 0 ${cLeft}% round 8px)`,
      translateX: iconCenter - labelCenter,
    };
  };

  const clearTooltip = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (!controlled) setHoveredIndex(null);
    setCoords({ clipPath: "", translateX: 0 });
    setIsEntering(true);
  };

  const handleMouseEnter = (index: number) => {
    if (controlled) return;
    const newCoords = calculatePosition(index);
    if (!newCoords) return;

    if (hoveredIndex === null) {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      setIsEntering(true);

      timeoutRef.current = setTimeout(() => {
        setCoords(newCoords);
        setHoveredIndex(index);
      }, tooltipDelay);
    } else {
      setCoords(newCoords);
      setHoveredIndex(index);
    }
  };

  useEffect(() => {
    setInLibraryPreview(Boolean(rootRef.current?.closest("[data-preview-item]")));
  }, []);

  useEffect(() => {
    if (!controlled) return undefined;
    if (controlledIndex === null) {
      setCoords({ clipPath: "", translateX: 0 });
      setIsEntering(true);
      return undefined;
    }
    const frame = window.requestAnimationFrame(() => {
      const newCoords = calculatePosition(controlledIndex);
      if (newCoords) setCoords(newCoords);
    });
    return () => window.cancelAnimationFrame(frame);
    // calculatePosition reads the current item layout and must follow the active index.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [controlled, controlledIndex]);

  useEffect(() => {
    const remeasure = () => {
      if (activeIndex === null) return;
      const newCoords = calculatePosition(activeIndex);
      if (newCoords) setCoords(newCoords);
    };
    window.addEventListener("resize", remeasure);
    return () => window.removeEventListener("resize", remeasure);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  return (
    <MotionConfig reducedMotion={inLibraryPreview ? "never" : "user"}>
      <div className="theme-injected relative" ref={rootRef}>
        <div className="flex items-center justify-center">
          <div
            className="text-foreground relative"
            onMouseLeave={() => {
              if (!controlled) clearTooltip();
            }}
          >
            <AnimatePresence>
              {activeIndex !== null && coords.clipPath !== "" && (
                <motion.div
                  className="absolute bottom-16 left-0"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <motion.div
                    className="bg-muted text-muted-foreground flex rounded-lg"
                    animate={{
                      clipPath: coords.clipPath,
                      x: coords.translateX,
                    }}
                    transition={{
                      type: "spring",
                      bounce: 0,
                      duration: isEntering ? 0 : 0.4,
                    }}
                    onUpdate={() => {
                      if (isEntering) {
                        setIsEntering(false);
                      }
                    }}
                  >
                    <div className="inline-flex h-8 items-center justify-center">
                      {items.map((item, index) => (
                        <div
                          key={`real-${index}`}
                          className="flex items-center justify-center gap-1 px-2 text-sm font-medium whitespace-nowrap"
                        >
                          <span className="text-muted-foreground">{item.label}</span>
                          {item.hasBadge && (
                            <div className="text-muted-foreground flex items-center gap-0.5">
                              <span className="border-border flex items-center justify-center rounded-lg border p-1">
                                <CommandIcon className="text-muted-foreground size-3" />
                              </span>
                            </div>
                          )}
                          {item.labelHasKeyword && (
                            <div className="text-muted-foreground flex items-center gap-0.5">
                              {item.labelHasKeyword.map((key, i) => (
                                <span
                                  key={i}
                                  className="border-border flex items-center justify-center rounded-lg border px-1 tabular-nums"
                                >
                                  {key}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="bg-muted border-border z-10 inline-flex items-center justify-center rounded-lg border p-2 backdrop-blur">
              {items.map((item, index) => (
                <button
                  key={index}
                  type="button"
                  onMouseEnter={() => handleMouseEnter(index)}
                  onFocus={() => handleMouseEnter(index)}
                  onBlur={() => {
                    if (!controlled) clearTooltip();
                  }}
                  ref={(el) => {
                    buttonRefs.current[index] = el;
                  }}
                  className="hover:bg-accent focus-visible:outline-ring flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  <div className="text-muted-foreground flex size-10 items-center justify-center p-1.5">
                    {item.icon}
                  </div>
                  <span className="sr-only">{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-0 left-0 flex h-0 overflow-hidden whitespace-nowrap opacity-0">
          {items.map((item, index) => (
            <div
              key={`measure-${index}`}
              ref={(el) => {
                measureRefs.current[index] = el;
              }}
              className="flex items-center justify-center gap-1 px-2 text-sm font-medium whitespace-nowrap"
            >
              <span>{item.label}</span>
              {item.hasBadge && (
                <div className="text-muted-foreground flex items-center gap-0.5">
                  <span className="border-border flex items-center justify-center rounded-lg border p-1">
                    <CommandIcon className="text-muted-foreground size-3" />
                  </span>
                </div>
              )}
              {item.labelHasKeyword && (
                <div className="text-muted-foreground flex items-center gap-0.5">
                  {item.labelHasKeyword.map((key, i) => (
                    <span
                      key={i}
                      className="border-border flex items-center justify-center rounded-lg border px-1 tabular-nums"
                    >
                      {typeof key === "string" ? key : "⌘"}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </MotionConfig>
  );
};
