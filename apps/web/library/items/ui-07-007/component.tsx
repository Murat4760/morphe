'use client';

import { type JSX, useEffect, useRef, useState } from 'react';
import { motion, MotionConfig, type Transition } from 'motion/react';
import { ArrowLeft01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';

const SPRING: Transition = {
  type: 'spring',
  bounce: 0.55,
  duration: 1,
};

export interface SplitButtonProps {
  mainButton?: string;
  buttons?: string[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSelect?: (name: string, index: number) => void;
  backLabel?: string;
}

export default function SplitButton({
  mainButton = 'New Project',
  buttons = ['iOS', 'macOS', 'tvOS'],
  open,
  defaultOpen = false,
  onOpenChange,
  onSelect,
  backLabel = 'Back',
}: SplitButtonProps = {}): JSX.Element {
  const [innerOpen, setInnerOpen] = useState<boolean>(defaultOpen);
  const controlled = open !== undefined;
  const isOpen = controlled ? open : innerOpen;
  const mainRef = useRef<HTMLButtonElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);

  const setOpen = (next: boolean) => {
    if (!controlled) setInnerOpen(next);
    onOpenChange?.(next);
  };

  useEffect(() => {
    if (isOpen && document.activeElement === mainRef.current) backRef.current?.focus({ preventScroll: true });
  }, [isOpen]);

  const close = (refocus = false) => {
    setOpen(false);
    if (refocus) mainRef.current?.focus({ preventScroll: true });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-h-[60px] w-full items-center justify-center font-semibold">
        <motion.button
          layout
          ref={mainRef}
          type="button"
          transition={SPRING}
          onClick={() => setOpen(true)}
          tabIndex={isOpen ? -1 : 0}
          aria-hidden={isOpen}
          className="bg-muted text-muted-foreground border border-border absolute z-10 rounded-lg px-8 py-3 tracking-tight whitespace-nowrap"
          initial={false}
          animate={{
            scaleX: isOpen ? 1.5 : 1,
            scaleY: isOpen ? 0.9 : 1,
            opacity: isOpen ? 0 : 1,
            filter: isOpen ? 'blur(8px)' : 'blur(0px)',
            pointerEvents: isOpen ? 'none' : 'auto',
          }}
          whileHover={{ scale: 1 }}
          whileTap={{ scale: 1.15 }}
        >
          {mainButton}
        </motion.button>

        <motion.div
          layout
          transition={SPRING}
          className="absolute z-0 flex items-center justify-center gap-2"
          initial={false}
          aria-hidden={!isOpen}
          animate={{
            scaleX: isOpen ? 1 : 0.2,
            scaleY: isOpen ? 1 : 0.9,
            opacity: isOpen ? 1 : 0,
            filter: isOpen ? 'blur(0px)' : 'blur(8px)',
            pointerEvents: isOpen ? 'auto' : 'none',
          }}
        >
          <motion.button
            ref={backRef}
            type="button"
            aria-label={backLabel}
            tabIndex={isOpen ? 0 : -1}
            onClick={() => close(true)}
            className="bg-muted text-muted-foreground border border-border flex items-center justify-center rounded-lg p-3 tracking-tight"
            whileHover={{ scale: 1 }}
            whileTap={{ scale: 1.15 }}
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} />
          </motion.button>

          {buttons.map((name, index) => {
            return (
              <motion.button
                key={name}
                type="button"
                tabIndex={isOpen ? 0 : -1}
                onClick={() => {
                  onSelect?.(name, index);
                  close(true);
                }}
                className="bg-muted text-muted-foreground border border-border rounded-lg px-6 py-3 tracking-tight"
                whileHover={{ scale: 1 }}
                whileTap={{ scale: 1.05 }}
              >
                {name}
              </motion.button>
            );
          })}
        </motion.div>
      </div>
    </MotionConfig>
  );
}
