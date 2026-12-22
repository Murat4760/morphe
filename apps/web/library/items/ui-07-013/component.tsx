'use client';

import { X, Link } from 'lucide-react';
import { IoQrCodeOutline } from 'react-icons/io5';
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useReducedMotion,
  type Transition,
} from 'motion/react';
import { useEffect, useId, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import useMeasure from 'react-use-measure';

interface ShowQrProps {
  value: string;
  buttonLabel?: string;
  onCopy?: () => void;
  reducedMotion?: boolean;
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
}

const writeClipboard = async (value: string) => {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return;
  }
  const area = document.createElement('textarea');
  area.value = value;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  try {
    document.execCommand('copy');
  } finally {
    area.remove();
  }
};

export const ShowQr = ({
  value,
  buttonLabel = 'Show QR Code',
  onCopy,
  reducedMotion,
  expanded,
  defaultExpanded = false,
  onExpandedChange,
}: ShowQrProps) => {
  const [uncontrolledExpanded, setUncontrolledExpanded] = useState(defaultExpanded);
  const [isCopied, setIsCopied] = useState(false);
  const systemReducedMotion = useReducedMotion();
  const reduced = reducedMotion ?? systemReducedMotion ?? false;
  const contentId = useId();

  const [ref, bounds] = useMeasure({ offsetSize: true });

  const isExpanded = expanded ?? uncontrolledExpanded;
  const setExpanded = (next: boolean) => {
    if (expanded === undefined) setUncontrolledExpanded(next);
    onExpandedChange?.(next);
  };

  useEffect(() => {
    if (isCopied) {
      const t = setTimeout(() => setIsCopied(false), 2000);
      return () => clearTimeout(t);
    }
  }, [isCopied]);

  const springConfig: Transition = reduced
    ? { duration: 0 }
    : {
        type: 'spring',
        bounce: 0.25,
        visualDuration: 0.35,
      };

  const collapsedTransition: Transition = reduced
    ? { duration: 0 }
    : {
        type: 'spring',
        bounce: 0.15,
        visualDuration: 0.35,
      };

  const copyLink = async () => {
    try {
      await writeClipboard(value);
      setIsCopied(true);
      onCopy?.();
    } catch {
      setIsCopied(false);
    }
  };

  return (
    <div className="theme-injected flex h-full w-full items-center justify-center overflow-hidden transition-colors">
      <MotionConfig
        transition={isExpanded ? springConfig : collapsedTransition}
        reducedMotion={reduced ? 'always' : 'never'}
      >
        <motion.div
          initial={{
            width: 172,
          }}
          animate={{
            width: isExpanded ? 204 : 172,
            height: isExpanded ? bounds.height : 44,
          }}
          className="overflow-hidden rounded-lg bg-muted shadow-sm"
        >
          <div ref={ref} className="">
            <AnimatePresence mode="popLayout" initial={false}>
              {!isExpanded ? (
                <motion.button
                  key="collapsed"
                  type="button"
                  aria-expanded={false}
                  aria-controls={contentId}
                  className="flex h-11 w-full cursor-pointer items-center justify-center gap-1 px-4 py-2 font-medium text-foreground"
                  onClick={() => setExpanded(true)}
                  initial={{ opacity: 0, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, filter: 'blur(4px)' }}
                >
                  <IoQrCodeOutline aria-hidden="true" className="size-5" />
                  <span className="text-sm">{buttonLabel}</span>
                </motion.button>
              ) : (
                <motion.div
                  key="expanded"
                  id={contentId}
                  className="flex flex-col items-center gap-1 p-2 text-foreground"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{
                    opacity: 0,
                    transition: {
                      duration: reduced ? 0 : 0.2,
                      ease: 'easeOut',
                    },
                  }}
                >
                  <motion.div
                    className="flex size-[88px] items-center justify-center rounded-lg border border-border bg-background p-1.5"
                    initial={{ opacity: 0, y: 60, scale: 1.2 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                  >
                    <QRCodeSVG
                      value={value}
                      size={76}
                      level="H"
                      fgColor="currentColor"
                      bgColor="transparent"
                      className="h-full w-full text-foreground"
                    />
                  </motion.div>

                  <div className="flex w-full items-center gap-2">
                    <motion.button
                      type="button"
                      className="flex h-11 flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-border bg-background px-2 text-xs font-medium"
                      onClick={copyLink}
                      layout
                    >
                      <motion.span layout className="inline-flex">
                        <Link aria-hidden="true" className="size-4" />
                      </motion.span>
                      <AnimatedText
                        from="Copy"
                        to="Copied"
                        isCopied={isCopied}
                        reducedMotion={reduced}
                      />
                      <motion.span layout>Link</motion.span>
                    </motion.button>

                    <button
                      type="button"
                      aria-label="Hide QR code"
                      className="flex size-11 cursor-pointer items-center justify-center rounded-lg border border-border bg-background"
                      onClick={() => {
                        setExpanded(false);
                        setIsCopied(false);
                      }}
                    >
                      <X aria-hidden="true" className="size-4" />
                    </button>
                  </div>
                  <span aria-live="polite" className="sr-only">
                    {isCopied ? 'Link copied' : ''}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </MotionConfig>
    </div>
  );
};

const AnimatedText = ({
  from,
  to,
  isCopied,
  reducedMotion,
}: {
  from: string;
  to: string;
  isCopied: boolean;
  reducedMotion: boolean;
}) => {
  const activeText = isCopied ? to : from;

  return (
    <span className="flex text-xs tracking-tight will-change-transform">
      <AnimatePresence mode="popLayout" initial={false}>
        {activeText.split('').map((char, index) => {
          const displayChar = char === ' ' ? '\u00A0' : char;

          return (
            <motion.span
              key={char + index}
              layout
              initial={{ opacity: 0, y: 5, scale: 0.7 }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
                transition: reducedMotion
                  ? { duration: 0 }
                  : {
                      type: 'spring',
                      stiffness: 200,
                      damping: 20,
                      delay: 0.03 * index,
                    },
              }}
              exit={{ opacity: 0, y: -5, scale: 0.7 }}
            >
              {displayChar}
            </motion.span>
          );
        })}
      </AnimatePresence>
    </span>
  );
};

export default ShowQr;
