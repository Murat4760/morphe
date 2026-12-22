'use client';

import { motion, AnimatePresence } from 'motion/react';

import { useState, useEffect, useRef, type FC } from 'react';

export interface LabeledProgressIndicatorProps {
  labels: string[];
  progress?: string;
  intervalMs?: number;
  showThemeToggle?: boolean;
}

export const LabeledProgressIndicator: FC<LabeledProgressIndicatorProps> = ({
  labels,
  progress = '55%',
  intervalMs = 2000,
}) => {
  const [labelIndex, setLabelIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const [reducedStandalone, setReducedStandalone] = useState<boolean | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedStandalone(media.matches && !root.closest('[data-preview-item]'));
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (reducedStandalone !== false || labels.length < 2) return undefined;
    const interval = setInterval(() => {
      setLabelIndex((prev) => (prev + 1) % labels.length);
    }, intervalMs);

    return () => clearInterval(interval);
  }, [labels.length, intervalMs, reducedStandalone]);

  if (!labels.length) return null;

  const currentIndex = labelIndex % labels.length;
  const parsedProgress = Number.parseFloat(progress);
  const progressValue = Number.isFinite(parsedProgress) ? Math.min(100, Math.max(0, parsedProgress)) : undefined;
  const animated = reducedStandalone === false;
  const motionKey = reducedStandalone === null ? 'pending' : animated ? 'animated' : 'reduced';
  const labelTransition = animated
    ? {
        type: 'spring' as const,
        stiffness: 600,
        damping: 100,
        mass: 10,
      }
    : { duration: 0 };

  return (
    <div ref={rootRef} className="theme-injected flex flex-col items-center gap-5">
      <div className="relative flex w-full items-center justify-center perspective-[800px] transform-3d">
        <AnimatePresence mode="popLayout">
          <motion.span
            key={`${motionKey}-${labelIndex}`}
            initial={animated ? {
              opacity: 0,
              y: 10,
              scale: 2,
              filter: 'blur(4px)',
              rotateX: -60,
            } : false}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              filter: 'blur(0px)',
              rotateX: 0,
            }}
            exit={{
              opacity: 0,
              filter: 'blur(4px)',
              rotateX: 90,
              scale: 0.9,
            }}
            transition={labelTransition}
            className="origon-bottom text-muted-foreground flex w-full items-center justify-center text-3xl font-bold will-change-transform transform-3d"
          >
            {labels[currentIndex]}
          </motion.span>
        </AnimatePresence>
      </div>

      <div
        className="border-border bg-muted h-4 w-full max-w-[320px] overflow-hidden rounded-lg border shadow-inner"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progressValue}
        aria-label="Progress"
      >
        <motion.div
          key={motionKey}
          initial={animated ? { width: '0%' } : false}
          animate={{ width: progress }}
          transition={animated ? { duration: 1, ease: 'easeOut' } : { duration: 0 }}
          className="bg-primary relative h-full overflow-hidden rounded-lg"
        >
          {animated && (
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: '200%' }}
              transition={{
                duration: intervalMs / 1000,
                repeat: Infinity,
                ease: 'linear',
              }}
              className="via-primary absolute inset-y-0 w-full bg-gradient-to-r from-transparent to-transparent brightness-150"
            />
          )}
        </motion.div>
      </div>
    </div>
  );
};
