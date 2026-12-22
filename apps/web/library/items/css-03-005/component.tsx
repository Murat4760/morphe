"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

import "./style.css";

export type TrifoldCourse = {
  title: ReactNode;
  price: ReactNode;
  label?: ReactNode;
  featuredLabel?: ReactNode;
};

export type TrifoldSetMenusProps = {
  left: TrifoldCourse;
  middle: TrifoldCourse;
  right: TrifoldCourse;
  coverTitle: ReactNode;
  coverSubtitle?: ReactNode;
  coverFoot?: ReactNode;
  addons?: ReactNode;
  className?: string;
};

function CoursePanel({
  course,
  id,
  className,
  front = true,
}: {
  course: TrifoldCourse;
  id: string;
  className: string;
  front?: boolean;
}) {
  return (
    <div className={`tri-face ${front ? "tri-front " : ""}plan ${className}`}>
      {course.featuredLabel ? <p className="pick">{course.featuredLabel}</p> : null}
      <h2 id={id}>{course.title}</h2>
      <p className="price">
        <span className="num">{course.price}</span> <span className="per">{course.label}</span>
      </p>
    </div>
  );
}

export function TrifoldSetMenus({
  left,
  middle,
  right,
  coverTitle,
  coverSubtitle,
  coverFoot,
  addons,
  className = "",
}: TrifoldSetMenusProps) {
  const trifoldRef = useRef<HTMLDivElement>(null);
  const baseId = useId().replace(/:/g, "");

  useEffect(() => {
    const trifold = trifoldRef.current;
    if (!trifold) return undefined;

    const observer = "IntersectionObserver" in window
      ? new IntersectionObserver(
          (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
              trifold.classList.add("go");
              observer?.unobserve(trifold);
            }
          },
          { threshold: 0.2 },
        )
      : null;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");

    const update = () => {
      const reducedStandalone = media.matches && !trifold.closest("[data-preview-item]");
      trifold.dataset.reduced = reducedStandalone ? "true" : "false";
      if (reducedStandalone) {
        trifold.classList.remove("go");
        observer?.unobserve(trifold);
      } else if (observer) {
        observer.observe(trifold);
      } else {
        trifold.classList.add("go");
      }
    };

    update();
    media.addEventListener("change", update);
    return () => {
      media.removeEventListener("change", update);
      observer?.disconnect();
    };
  }, []);

  return (
    <div className="js trifold-mount">
      <div className={`trifold ${className}`} data-play="" ref={trifoldRef}>
        <article className="tri-panel tri-left" aria-labelledby={`${baseId}-left`}>
          <CoursePanel course={left} id={`${baseId}-left`} className="" />
          <div className="tri-face tri-back cover" aria-hidden="true">
            <p className="cover-mark">{coverTitle}</p>
            {coverSubtitle ? <p className="cover-sub">{coverSubtitle}</p> : null}
            {coverFoot ? <p className="cover-foot">{coverFoot}</p> : null}
          </div>
        </article>

        <article className="tri-panel tri-mid" aria-labelledby={`${baseId}-middle`}>
          <CoursePanel course={middle} id={`${baseId}-middle`} className="plan-pick" front={false} />
        </article>

        <article className="tri-panel tri-right" aria-labelledby={`${baseId}-right`}>
          <CoursePanel course={right} id={`${baseId}-right`} className="" />
          <div className="tri-face tri-back addons" aria-hidden="true">
            {addons}
          </div>
        </article>
      </div>
    </div>
  );
}

export default TrifoldSetMenus;
