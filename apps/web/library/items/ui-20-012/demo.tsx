import AmenitiesSquare, { type AmenityGridItem } from "./component";

function Icon({ children }: { children: React.ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      className="size-6"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      {children}
    </svg>
  );
}

const items: AmenityGridItem[] = [
  {
    title: "Step-free entry",
    description: "Flat route from street",
    icon: (
      <Icon>
        <path d="M4 20h16" />
        <path d="M6 20V9l6-5 6 5v11" />
        <path d="M10 20v-6h4v6" />
      </Icon>
    ),
  },
  {
    title: "Wheelchair space",
    description: "Room at low tables",
    icon: (
      <Icon>
        <circle cx="10" cy="6" r="2" />
        <path d="M10 8v5h5l3 5" />
        <path d="M10 11h4" />
        <path d="M13 18a5 5 0 1 1-5-5" />
      </Icon>
    ),
  },
  {
    title: "Accessible toilet",
    description: "Wide door, ground floor",
    icon: (
      <Icon>
        <path d="M7 3h10v18H7z" />
        <path d="M14 12h.01" />
        <path d="M10 7h4" />
      </Icon>
    ),
  },
  {
    title: "Vegetarian choices",
    description: "Marked on the menu",
    icon: (
      <Icon>
        <path d="M5 19c8 0 14-6 14-14-8 0-14 6-14 14Z" />
        <path d="M5 19c3-5 6-8 10-10" />
      </Icon>
    ),
  },
];

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-start overflow-hidden bg-paper text-ink">
      <style>{`
        .amenities-demo { width: 100%; max-width: none; padding: 3.4cqw 4cqw 0; }
        .amenities-demo > div > div { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 3.4cqw; }
        .amenities-demo [data-amenity-icon] { padding: 1.9cqw; border-radius: 1.8cqw; }
        .amenities-demo [data-amenity-icon] svg { width: 5cqw; height: 5cqw; }
        .amenities-demo h3 { margin-top: 1.6cqw; font-size: 4.35cqw; line-height: 1.05; letter-spacing: -0.02em; }
        .amenities-demo p { margin-top: 0.7cqw; font-size: 3.55cqw; line-height: 1.12; }
      `}</style>
      <div className="amenities-demo">
        <AmenitiesSquare items={items} />
      </div>
    </div>
  );
}
