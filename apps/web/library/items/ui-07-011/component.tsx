'use client';

import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { useId, useRef, useState, type FormEvent } from 'react';

const springConfig = {
  type: 'spring',
  visualDuration: 0.35,
  bounce: 0.3,
} as const;

export interface VoucherCodeFieldProps {
  label?: string;
  placeholder?: string;
  prompt?: string;
  activateLabel?: string;
  name?: string;
  initialValue?: string;
  closedWidth?: string | number;
  openWidth?: string | number;
  className?: string;
  onActivate?: (value: string) => void;
}

export default function VoucherCodeField({
  label = 'Voucher code',
  placeholder = 'Voucher code',
  prompt = 'I have a ',
  activateLabel = 'Activate',
  name = 'voucher-code',
  initialValue = '',
  closedWidth = '230px',
  openWidth = '400px',
  className,
  onActivate,
}: VoucherCodeFieldProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [value, setValue] = useState(initialValue);
  const inputId = useId();
  const labelId = useId();
  const openButtonRef = useRef<HTMLButtonElement>(null);

  const activate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const code = value.trim();
    if (!code) return;
    onActivate?.(code);
    setIsOpen(false);
    requestAnimationFrame(() => openButtonRef.current?.focus());
  };

  return (
    <MotionConfig reducedMotion="user" transition={springConfig}>
      <div className="theme-injected flex h-full w-full items-center justify-center">
        <div className="w-full min-w-0">
          <span
            className="voucher-label text-foreground mb-2 block text-sm font-medium"
            id={labelId}
          >
            {label}
          </span>
          <motion.div
            className={`voucher-pill border-border bg-card text-card-foreground relative h-16 max-w-full rounded-full border text-lg focus-within:ring-[3px] focus-within:ring-ring/50${className ? ` ${className}` : ''}`}
            animate={{ width: isOpen ? openWidth : closedWidth }}
          >
            <div className="flex h-full w-full items-center justify-center gap-1 overflow-hidden relative pr-3 pl-4 font-semibold">
              <AnimatePresence mode="popLayout">
                {!isOpen && (
                  <motion.button
                    aria-controls={inputId}
                    aria-expanded={isOpen}
                    className="voucher-open flex h-full min-h-11 w-full min-w-0 cursor-pointer items-center justify-center gap-1 rounded-full font-semibold"
                    exit={{ opacity: 0, filter: 'blur(4px)' }}
                    key="closed"
                    onClick={() => setIsOpen(true)}
                    ref={openButtonRef}
                    type="button"
                  >
                    <motion.span
                      key="close"
                      initial={{ opacity: 0, filter: 'blur(4px)' }}
                      animate={{
                        opacity: 1,
                        filter: 'blur(0px)',
                        transition: {
                          type: 'spring',
                          visualDuration: 0.2,
                          bounce: 0,
                          delay: 0.05,
                        },
                      }}
                      exit={{ opacity: 0, filter: 'blur(4px)' }}
                      transition={{
                        type: 'spring',
                        visualDuration: 0.2,
                        bounce: 0,
                      }}
                    >
                      {prompt}
                    </motion.span>
                    <motion.span layoutId="placeholder">
                      {placeholder}
                    </motion.span>
                  </motion.button>
                )}
              </AnimatePresence>

              <AnimatePresence mode="popLayout" anchorX="right">
                {isOpen && (
                  <form
                    key="open"
                    className="flex flex-1 items-center justify-start"
                    onSubmit={activate}
                  >
                    <motion.span
                      layoutId="placeholder"
                      className="text-muted-foreground pointer-events-none absolute text-lg font-medium"
                      initial={{ opacity: 0 }}
                      animate={{
                        opacity: value.length === 0 ? 1 : 0,
                      }}
                      exit={{
                        opacity: 0,
                        filter: 'blur(4px)',
                      }}
                      transition={{
                        type: 'spring',
                        visualDuration: 0.25,
                        bounce: 0.1,
                      }}
                    >
                      {placeholder}
                    </motion.span>

                    <motion.input
                      aria-labelledby={labelId}
                      autoComplete="off"
                      autoFocus
                      initial={{
                        opacity: 0,
                        width: 0,
                      }}
                      animate={{
                        opacity: 1,
                        width: 'auto',
                      }}
                      exit={{
                        opacity: 0,
                        width: 0,
                      }}
                      id={inputId}
                      name={name}
                      required
                      spellCheck={false}
                      value={value}
                      onChange={(event) => setValue(event.target.value)}
                      className="text-foreground min-w-0 flex-1 bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    />

                    <motion.button
                      initial={{ opacity: 0, filter: 'blur(2px)' }}
                      animate={{ opacity: 1, filter: 'blur(0px)' }}
                      exit={{ opacity: 0, filter: 'blur(2px)' }}
                      transition={{
                        type: 'spring',
                        duration: 0.3,
                        bounce: 0.1,
                      }}
                      className="voucher-submit border-primary bg-primary text-primary-foreground min-h-11 cursor-pointer rounded-full border px-4 py-2"
                      type="submit"
                    >
                      {activateLabel}
                    </motion.button>
                  </form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>
    </MotionConfig>
  );
}
