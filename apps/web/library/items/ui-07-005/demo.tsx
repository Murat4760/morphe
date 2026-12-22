"use client";

import { Faq5 } from "./component";

export default function Demo() {
  return (
    <div className="faq-demo @container flex h-full w-full items-start justify-center overflow-hidden bg-paper text-ink">
      <style>{`
        .faq-demo > section {
          padding-block: 2.5cqw !important;
          padding-inline: 0 !important;
        }
        .faq-demo > section > div {
          width: 90cqw;
          max-width: none;
          gap: 2cqw;
          padding-inline: 0;
        }
        .faq-demo > section > div > div {
          display: block;
        }
        .faq-demo h2 {
          font-size: 5cqw !important;
          line-height: 1.05 !important;
        }
        .faq-demo h2 + div {
          margin-top: 0.9cqw;
          font-size: 3cqw !important;
          line-height: 1.3 !important;
        }
        .faq-demo [data-slot="accordion"] {
          margin-top: 1.5cqw;
        }
        .faq-demo [data-slot="accordion-trigger"] {
          padding-block: 1.5cqw;
          font-size: 3.4cqw !important;
          line-height: 1.25 !important;
        }
        .faq-demo [data-slot="accordion-trigger-icon"] {
          width: 3cqw !important;
          height: 3cqw !important;
        }
        .faq-demo [data-slot="accordion-content"] > div {
          padding-bottom: 1cqw !important;
          font-size: 3cqw !important;
          line-height: 1.35 !important;
        }
      `}</style>
      <Faq5
        defaultValue="item-0-0"
        categories={[
          {
            title: "Before you visit",
            description: "A few answers guests ask for most often.",
            items: [
              {
                question: "Do you cater for gluten-free guests?",
                answer: "Yes. Tell us about allergies when you book.",
              },
              {
                question: "When are you open?",
                answer: "Lunch is 12:00 to 15:00 and dinner is 19:00 to 22:30.",
              },
              {
                question: "Can I book by phone?",
                answer: "Yes. Call 020 555 0100.",
              },
            ],
          },
        ]}
      />
    </div>
  );
}
