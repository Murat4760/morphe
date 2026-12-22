'use client';

import { useState, type FC } from 'react';
import { motion, AnimatePresence } from 'motion/react';

import { FaFireFlameCurved, FaSailboat } from 'react-icons/fa6';
import { LuTent } from 'react-icons/lu';
import { type IconType } from 'react-icons';

interface ListItem {
  id: string;
  title: string;
  location: string;
  date: string;
  icon: IconType;
}

interface ListStackProps {
  items?: ListItem[];
}

const ITEMS: ListItem[] = [
  {
    id: '1',
    title: 'Camping',
    location: 'Yosemite Park',
    date: '5 August',
    icon: LuTent,
  },
  {
    id: '2',
    title: 'Boating',
    location: 'Lake Tahoe Park',
    date: '2 August',
    icon: FaSailboat,
  },
  {
    id: '3',
    title: 'Barbecue',
    location: 'Greenfield Shores',
    date: '28 July',
    icon: FaFireFlameCurved,
  },
];
const CARD_HEIGHT = 44;
const GAP = 4;
const COLLAPSED_OFFSET = -7;
const BUTTON_HEIGHT = 44;
const STEP = CARD_HEIGHT + GAP;

export const ListStack: FC<ListStackProps> = ({ items = ITEMS }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const expandedHeight = items.length * STEP + BUTTON_HEIGHT;
  const stackHeight = expandedHeight + 14;
  const expandedCardY = (index: number) =>
    (items.length - 1 - index) * STEP + CARD_HEIGHT / 2 - expandedHeight / 2;
  const expandedButtonY =
    items.length * STEP + BUTTON_HEIGHT / 2 - expandedHeight / 2;
  const collapsedTop =
    (items.length - 1) * COLLAPSED_OFFSET - CARD_HEIGHT / 2;
  const collapsedBottom = STEP + BUTTON_HEIGHT / 2;
  const collapsedShift = (collapsedTop + collapsedBottom) / 2;

  return (
    <div
      className="theme-injected w-full font-sans"
      style={{ height: stackHeight }}
    >
      <div className="flex h-full w-full flex-col items-center justify-center">
        <div className="relative flex h-full w-full flex-col items-center justify-center perspective-[1000px]">
          {items.map((item, i) => {
            return (
              <motion.div
                className="bg-card border-border absolute left-1/2 top-1/2 flex w-[270px] max-w-[calc(100%_-_8px)] items-center rounded-lg border px-3 py-2 shadow-sm backdrop-blur-2xl"
                key={item.id}
                animate={isExpanded ? 'expanded' : 'collapsed'}
                style={{
                  height: CARD_HEIGHT,
                  marginTop: -CARD_HEIGHT / 2,
                }}
                variants={{
                  expanded: {
                    x: '-50%',
                    y: expandedCardY(i),
                    z: 10,
                  },
                  collapsed: {
                    x: '-50%',
                    y: i * COLLAPSED_OFFSET - collapsedShift,
                    z: i * 60,
                  },
                }}
                transition={{
                  type: 'spring',
                  stiffness: 200,
                  damping: 23,
                }}
              >
                <div className="flex w-full items-center font-sans">
                  <div className="text-foreground flex w-full items-center gap-x-2">
                    <div className="bg-primary text-primary-foreground flex size-8 shrink-0 items-center justify-center rounded-lg">
                      <item.icon size={18} />
                    </div>
                    <div className="leading-tighter min-w-0 flex-1">
                      <h3 className="text-foreground truncate text-sm">{item.title}</h3>
                      <p className="text-muted-foreground truncate text-xs">
                        {item.location}
                      </p>
                    </div>

                    <span className="leading-tighter text-muted-foreground mb-[2px] ml-2 shrink-0 self-end text-end text-xs">
                      {item.date}
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
          <motion.button
            type="button"
            aria-expanded={isExpanded}
            aria-label={isExpanded ? 'Hide list' : 'Show list'}
            className="border-border bg-card text-foreground absolute left-1/2 top-1/2 min-h-11 cursor-pointer rounded-lg border px-4 py-2 shadow-sm"
            style={{ marginTop: -BUTTON_HEIGHT / 2 }}
            animate={{
              x: '-50%',
              y: isExpanded ? expandedButtonY : STEP - collapsedShift,
              z: isExpanded ? 0 : 40,
            }}
            transition={{
              type: 'spring',
              stiffness: 200,
              damping: 25,
            }}
            layout
            onClick={() => {
              setIsExpanded((prev) => !prev);
            }}
          >
            <AnimatePresence mode="popLayout">
              <motion.span
                layout
                key={isExpanded ? 'hide' : 'show'}
                initial={{
                  opacity: 0,
                }}
                animate={{
                  opacity: 1,
                }}
                exit={{
                  opacity: 0,
                }}
                transition={{
                  duration: 0.2,
                }}
              >
                {isExpanded ? 'Hide ' : 'Show '}
              </motion.span>
            </AnimatePresence>
          </motion.button>
        </div>
      </div>
    </div>
  );
};
