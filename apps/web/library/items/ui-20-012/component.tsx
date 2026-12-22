import type { ReactNode } from "react";

export interface AmenityGridItem {
  title: string;
  description: string;
  icon: ReactNode;
}

export interface AmenitiesSquareProps {
  items: AmenityGridItem[];
}

export default function AmenitiesSquare({ items }: AmenitiesSquareProps) {
  return (
    <div className="@container mx-auto max-w-7xl px-4 py-8">
      <div className="grid grid-cols-1 gap-8 @sm:grid-cols-2 @lg:grid-cols-4">
        {items.map((item) => (
          <div className="text-center" key={item.title}>
            <div className="inline-flex rounded-lg bg-gray-100 p-3 text-gray-700" data-amenity-icon>
              {item.icon}
            </div>

            <h3 className="mt-4 text-lg font-semibold text-gray-900">{item.title}</h3>

            <p className="mt-2 text-pretty text-gray-700">{item.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
