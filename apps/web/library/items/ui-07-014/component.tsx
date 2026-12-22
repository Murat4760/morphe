'use client';

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import {
  motion,
  useMotionValue,
  useTransform,
  animate,
  type MotionValue,
} from 'framer-motion';
import { cn } from '@/lib/utils';

interface RulerItemProps {
  value: number;
  x: MotionValue<number>;
  itemWidth: number;
  max: number;
  min: number;
}

function RulerItem({ value, x, itemWidth, max, min }: RulerItemProps) {
  const distance = useTransform(x, (latest) => {
    const itemPos = (value - min) * itemWidth;
    return Math.abs(itemPos + latest);
  });

  const opacity = useTransform(distance, [0, itemWidth], [1, 0.3]);
  const scale = useTransform(distance, [0, itemWidth * 0.8], [1.1, 0.9]);

  return (
    <div className="flex h-full shrink-0 flex-col" style={{ width: itemWidth }}>
      <div className="relative flex h-full w-full flex-col items-center justify-end">
        <motion.span
          className="text-foreground mb-1 text-4xl font-semibold tabular-nums select-none"
          style={{ opacity, scale }}
        >
          {value}
        </motion.span>

        <div className="relative flex h-8 w-full items-end">
          <div className="bg-muted-foreground absolute left-1/2 z-10 h-8 w-[4px] -translate-x-1/2 rounded-t-full" />
          <div className="flex w-full translate-x-1/2 justify-evenly">
            {value !== max &&
              Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={`${value}-sub-${i}`}
                  className="bg-border h-4 w-[4px] rounded-t-full"
                />
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}

interface FractionalPickerProps {
  min?: number;
  max?: number;
  defaultValue?: number;
  itemWidth?: number;
  height?: number;
  label?: string;
  labelledBy?: string;
  onChange?: (value: number) => void;
  className?: string;
}

export function FractionalPicker({
  min = 0,
  max = 20,
  defaultValue = 0,
  itemWidth = 80,
  height = 120,
  label = 'Choose a value',
  labelledBy,
  onChange,
  className,
}: FractionalPickerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const [reducedStandalone, setReducedStandalone] = useState<boolean | null>(null);

  const x = useMotionValue(-(defaultValue - min) * itemWidth);
  const [activeValue, setActiveValue] = useState(defaultValue);

  const animateTo = (target: number) => {
    if (reducedStandalone === true) {
      animate(x, target, { duration: 0 });
      return;
    }
    animate(x, target, {
      type: 'spring',
      stiffness: 400,
      damping: 40,
    });
  };

  const snap = () => {
    const currentX = x.get();
    const closestValue = Math.round(currentX / itemWidth) * itemWidth;
    animateTo(closestValue);
  };

  const moveTo = (value: number) => {
    const clamped = Math.min(max, Math.max(min, value));
    animateTo(-(clamped - min) * itemWidth);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const current = Math.min(max, Math.max(min, min + Math.round(-x.get() / itemWidth)));
    let next: number | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') next = current + 1;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') next = current - 1;
    if (event.key === 'PageUp') next = current + 2;
    if (event.key === 'PageDown') next = current - 2;
    if (event.key === 'Home') next = min;
    if (event.key === 'End') next = max;
    if (next === null) return;
    event.preventDefault();
    moveTo(next);
  };

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return undefined;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedStandalone(media.matches && !root.closest('[data-preview-item]'));
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    return x.on('change', (latest) => {
      const val = min + Math.round(-latest / itemWidth);
      if (val !== activeValue && val >= min && val <= max) {
        setActiveValue(val);
        onChange?.(val);
      }
    });
  }, [x, itemWidth, activeValue, onChange, min, max]);

  useLayoutEffect(() => {
    if (!containerRef.current) return undefined;

    const updateWidth = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.offsetWidth);
      }
    };

    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      role="slider"
      tabIndex={0}
      aria-label={labelledBy ? undefined : label}
      aria-labelledby={labelledBy}
      aria-orientation="horizontal"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={activeValue}
      onKeyDown={handleKeyDown}
      className={cn(
        'theme-injected bg-background border-border relative max-w-[600px] overflow-hidden rounded-lg border shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground',
        className,
      )}
      style={{ height }}
    >
      <div className="pointer-events-none absolute top-0 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center">
        <div
          className="bg-foreground h-6 w-10 "
          style={{ clipPath: 'polygon(0 0, 100% 0, 80% 100%, 20% 100%)' }}
        />
        <div className="bg-foreground mt-1 h-1.5 w-1.5 rounded-full" />
      </div>

      <motion.div
        drag="x"
        style={{
          x,
          paddingLeft: containerWidth / 2 - itemWidth / 2,
          paddingRight: containerWidth / 2 - itemWidth / 2,
        }}
        dragConstraints={{
          left: -(max - min) * itemWidth,
          right: 0,
        }}
        dragElastic={0.1}
        onDragEnd={snap}
        className="flex h-full cursor-grab items-end active:cursor-grabbing"
      >
        {Array.from({ length: max - min + 1 }, (_, i) => (
          <RulerItem
            key={i + min}
            value={i + min}
            x={x}
            itemWidth={itemWidth}
            max={max}
            min={min}
          />
        ))}
      </motion.div>

      <div className="from-background via-background/60 pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r to-transparent" />
      <div className="from-background via-background/60 pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l to-transparent" />
    </div>
  );
}
