"use client";

import { MotionConfig } from "motion/react";
import { FeatureCarousel } from "./component";

export default function Demo() {
  return (
    <div className="h-full w-full bg-paper px-[3%] pt-[4%]">
      <MotionConfig reducedMotion="user">
        <FeatureCarousel
          title="Four-course supper"
          description="Four courses"
          steps={[
            { id: "1", name: "Starter", title: "To start", description: "Bread and mezze" },
            { id: "2", name: "Main", title: "Main", description: "Fish and salad" },
            { id: "3", name: "Dessert", title: "Dessert", description: "Pistachio baklava" },
            { id: "4", name: "Tea", title: "To finish", description: "Black tea" },
          ]}
          image={{
            step1light1: "/library/samples/01.webp",
            step1light2: "/library/samples/09.webp",
            step2light1: "/library/samples/02.webp",
            step2light2: "/library/samples/08.webp",
            step3light: "/library/samples/04.webp",
            step4light: "/library/samples/05.webp",
            alt: "",
          }}
        />
      </MotionConfig>
    </div>
  );
}
