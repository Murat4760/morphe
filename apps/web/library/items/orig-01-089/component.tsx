"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";

import "./menu-scrollspy-chips.css";

export type MenuScrollspyItem = {
  name: string;
  price: string;
  description?: string;
  allergens?: string[];
};

export type MenuScrollspySection = {
  id: string;
  label: string;
  heading?: string;
  note?: string;
  items: MenuScrollspyItem[];
};

type MenuScrollspyChipsProps = {
  sections: MenuScrollspySection[];
  ariaLabel?: string;
  initialSectionId?: string;
  activeSectionId?: string;
  onActiveSectionChange?: (id: string) => void;
  className?: string;
  children?: ReactNode;
};

type ScrollLock = {
  id: string;
  top: number;
};

function usePreviewReducedMotion(rootRef: RefObject<HTMLElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(Boolean(query.matches && !rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

function validSectionId(sections: MenuScrollspySection[], id: string | undefined) {
  return sections.some((section) => section.id === id) ? id : undefined;
}

export default function MenuScrollspyChips({
  sections,
  ariaLabel = "Menu sections",
  initialSectionId,
  activeSectionId,
  onActiveSectionChange,
  className = "",
  children,
}: MenuScrollspyChipsProps) {
  const rootRef = useRef<HTMLElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const chipsRef = useRef<HTMLDivElement>(null);
  const chipRefs = useRef(new Map<string, HTMLAnchorElement>());
  const sectionRefs = useRef(new Map<string, HTMLElement>());
  const lockRef = useRef<ScrollLock | null>(null);
  const unlockTimerRef = useRef<number | null>(null);
  const firstId = sections[0]?.id ?? "";
  const initialId = validSectionId(sections, initialSectionId) ?? firstId;
  const controlled = typeof activeSectionId === "string";
  const [internalActiveId, setInternalActiveId] = useState(initialId);
  const activeId = controlled
    ? validSectionId(sections, activeSectionId) ?? firstId
    : validSectionId(sections, internalActiveId) ?? firstId;
  const activeIdRef = useRef(activeId);
  const reduced = usePreviewReducedMotion(rootRef);

  useEffect(() => {
    activeIdRef.current = activeId;
  }, [activeId]);

  useEffect(() => () => {
    if (unlockTimerRef.current !== null) window.clearTimeout(unlockTimerRef.current);
  }, []);

  const commitActive = useCallback((id: string) => {
    if (!id || activeIdRef.current === id) return;
    activeIdRef.current = id;
    if (!controlled) setInternalActiveId(id);
    onActiveSectionChange?.(id);
  }, [controlled, onActiveSectionChange]);

  const updateActiveFromLayout = useCallback(() => {
    if (lockRef.current) return;
    const scroller = scrollerRef.current;
    if (!scroller || !sections.length) return;
    const scrollerRect = scroller.getBoundingClientRect();
    if (!scrollerRect.height) return;
    const maxTop = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
    if (scroller.scrollTop >= maxTop - 2) {
      commitActive(sections[sections.length - 1].id);
      return;
    }
    const chipsHeight = chipsRef.current?.getBoundingClientRect().height ?? 0;
    const preferredLine = scrollerRect.top + chipsHeight + scrollerRect.height * 0.22;
    const readingLine = Math.min(preferredLine, scrollerRect.bottom - 8);
    let nextId = sections[0].id;

    for (const section of sections) {
      const element = sectionRefs.current.get(section.id);
      if (!element) continue;
      if (element.getBoundingClientRect().top <= readingLine) nextId = section.id;
      else break;
    }
    commitActive(nextId);
  }, [commitActive, sections]);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || !sections.length) return undefined;
    let frame = 0;
    const requestUpdate = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(updateActiveFromLayout);
    };

    const observer = new IntersectionObserver(requestUpdate, {
      root: scroller,
      threshold: [0, 0.2, 0.65, 1],
    });
    const resizeObserver = new ResizeObserver(requestUpdate);
    for (const section of sections) {
      const element = sectionRefs.current.get(section.id);
      if (element) {
        observer.observe(element);
        resizeObserver.observe(element);
      }
    }
    if (chipsRef.current) resizeObserver.observe(chipsRef.current);
    resizeObserver.observe(scroller);
    requestUpdate();

    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      resizeObserver.disconnect();
    };
  }, [sections, updateActiveFromLayout]);

  useEffect(() => {
    const chipBar = chipsRef.current;
    const chip = chipRefs.current.get(activeId);
    if (!chipBar || !chip) return;
    const maxLeft = Math.max(0, chipBar.scrollWidth - chipBar.clientWidth);
    const centred = chip.offsetLeft - (chipBar.clientWidth - chip.offsetWidth) / 2;
    const left = Math.max(0, Math.min(maxLeft, centred));
    chipBar.scrollTo({
      left,
      behavior: reduced ? "auto" : "smooth",
    });
  }, [activeId, reduced]);

  const clearLock = useCallback(() => {
    lockRef.current = null;
    if (unlockTimerRef.current !== null) {
      window.clearTimeout(unlockTimerRef.current);
      unlockTimerRef.current = null;
    }
  }, []);

  const finishLockIfNeeded = useCallback(() => {
    const scroller = scrollerRef.current;
    const lock = lockRef.current;
    if (!scroller || !lock) return;
    const maxTop = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
    const targetTop = Math.min(lock.top, maxTop);
    const atTarget = Math.abs(scroller.scrollTop - targetTop) <= 2;
    const atEnd = targetTop >= maxTop && scroller.scrollTop >= maxTop - 2;
    if (atTarget || atEnd) clearLock();
  }, [clearLock]);

  const scrollToSection = (id: string) => {
    const scroller = scrollerRef.current;
    const target = sectionRefs.current.get(id);
    if (!scroller || !target) return;
    const scrollerRect = scroller.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const chipsHeight = chipsRef.current?.getBoundingClientRect().height ?? 0;
    const gap = Math.max(6, scrollerRect.height * 0.025);
    const maxTop = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
    const top = Math.max(
      0,
      Math.min(maxTop, scroller.scrollTop + targetRect.top - scrollerRect.top - chipsHeight - gap),
    );

    lockRef.current = { id, top };
    commitActive(id);
    if (unlockTimerRef.current !== null) window.clearTimeout(unlockTimerRef.current);
    unlockTimerRef.current = window.setTimeout(() => {
      lockRef.current = null;
      unlockTimerRef.current = null;
      updateActiveFromLayout();
    }, reduced ? 120 : 1500);
    scroller.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  };

  const handleScroll = () => {
    if (lockRef.current) {
      finishLockIfNeeded();
      return;
    }
    updateActiveFromLayout();
  };

  const interruptProgrammaticScroll = () => {
    if (!lockRef.current) return;
    clearLock();
    window.requestAnimationFrame(updateActiveFromLayout);
  };

  if (!sections.length) {
    return (
      <section ref={rootRef} className={`mssc ${className}`.trim()}>
        <p className="mssc-empty">No menu sections are available.</p>
      </section>
    );
  }

  return (
    <section ref={rootRef} className={`mssc ${className}`.trim()} aria-label={ariaLabel}>
      <div className="mssc-shell">
        <div
          ref={scrollerRef}
          className="mssc-scroller"
          data-mssc-scroller="true"
          role="region"
          aria-label={ariaLabel}
          tabIndex={0}
          onScroll={handleScroll}
          onWheel={interruptProgrammaticScroll}
          onTouchStart={interruptProgrammaticScroll}
          onKeyDown={(event) => {
            if (event.key !== "Enter" && event.key !== " ") interruptProgrammaticScroll();
          }}
        >
          <div className="mssc-sticky">
            <div ref={chipsRef} className="mssc-chips" role="navigation" aria-label={ariaLabel}>
              {sections.map((section) => {
                const active = section.id === activeId;
                return (
                  <a
                    key={section.id}
                    ref={(element) => {
                      if (element) chipRefs.current.set(section.id, element);
                      else chipRefs.current.delete(section.id);
                    }}
                    className="mssc-chip"
                    data-active={active ? "true" : "false"}
                    data-mssc-chip={section.id}
                    href={`#${section.id}`}
                    aria-current={active ? "location" : undefined}
                    onClick={(event) => {
                      event.preventDefault();
                      scrollToSection(section.id);
                    }}
                  >
                    {section.label}
                  </a>
                );
              })}
            </div>
          </div>

          <div className="mssc-body">
            {children && <div className="mssc-intro">{children}</div>}
            {sections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                ref={(element) => {
                  if (element) sectionRefs.current.set(section.id, element);
                  else sectionRefs.current.delete(section.id);
                }}
                className="mssc-section"
                data-mssc-section={section.id}
                aria-labelledby={`${section.id}-heading`}
              >
                <div className="mssc-section-head">
                  <h3 id={`${section.id}-heading`}>{section.heading ?? section.label}</h3>
                  {section.note && <p>{section.note}</p>}
                </div>
                <ul className="mssc-items">
                  {section.items.map((item) => (
                    <li className="mssc-item" key={item.name}>
                      <div className="mssc-item-line">
                        <h4>{item.name}</h4>
                        <span>{item.price}</span>
                      </div>
                      {item.description && <p className="mssc-description">{item.description}</p>}
                      {item.allergens?.length ? (
                        <p className="mssc-allergens">Allergens: {item.allergens.join(", ")}</p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
