import type { ReactElement } from "react";

import "./text-around-plate.css";

export type TextAroundPlateProps = {
  text: string;
  imageSrc: string;
  imageAlt: string;
  plateSide?: "left" | "right";
  className?: string;
};

export default function TextAroundPlate({
  text,
  imageSrc,
  imageAlt,
  plateSide = "left",
  className = "",
}: TextAroundPlateProps): ReactElement {
  return (
    <article className={`tap ${className}`.trim()} data-plate-side={plateSide}>
      <div className="tap__flow">
        <figure className="tap__plate">
          <img src={imageSrc} alt={imageAlt} width={1200} height={900} decoding="async" />
        </figure>
        <p className="tap__text">{text}</p>
      </div>
    </article>
  );
}
