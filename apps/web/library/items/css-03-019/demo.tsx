import GrowingCategoryTrail, { type CategoryTrailNode } from "./component";

const items: CategoryTrailNode[] = [
  {
    label: "Mains",
    children: [
      {
        label: "Wood fired",
        children: [
          { label: "Sea bass", detail: "£18" },
          { label: "Chicken", detail: "£16" },
          { label: "Flatbread", detail: "£9" },
        ],
      },
      {
        label: "Garden",
        children: [
          { label: "Grain bowl", detail: "£12" },
          { label: "Roast squash", detail: "£13" },
        ],
      },
    ],
  },
  {
    label: "Bread",
    children: [
      { label: "Warm loaf", detail: "£5" },
      { label: "Flatbread", detail: "£4" },
    ],
  },
  {
    label: "Sweets",
    children: [
      { label: "Rice pudding", detail: "£7" },
      { label: "Baklava", detail: "£7" },
    ],
  },
];

export default function Demo() {
  return (
    <div className="category-trail-demo @container flex h-full w-full items-start justify-center overflow-hidden bg-paper text-ink">
      <style>{`
        .category-trail-demo .growing-category-trail {
          width: 96cqw;
          min-height: 0;
          padding: 2cqw 2.4cqw;
          gap: 1.6cqw;
          border-radius: 1.8cqw;
        }
        .category-trail-demo .drive-head {
          gap: 2cqw;
        }
        .category-trail-demo .drive-head h1 {
          font-size: 5.2cqw;
          line-height: 1.05;
        }
        .category-trail-demo .count {
          flex: none;
          font-size: 3.6cqw;
          line-height: 1.1;
        }
        .category-trail-demo .trail {
          padding: 1cqw 1.2cqw;
          border-radius: 1.5cqw;
        }
        .category-trail-demo .crumb button {
          padding: .6cqw 1cqw;
          border-radius: 1cqw;
          font-size: 4cqw;
          line-height: 1.1;
        }
        .category-trail-demo .crumb + .crumb .crumb-body::before {
          width: 1.4cqw;
          height: 1.4cqw;
          margin: 0 1.5cqw 0 1cqw;
        }
        .category-trail-demo .row {
          grid-template-columns: 4.5cqw 1fr auto;
          gap: 1.8cqw;
          padding: 1.2cqw .8cqw;
          font-size: 4.2cqw;
          line-height: 1.1;
        }
        .category-trail-demo .row svg {
          width: 4cqw;
          height: 3.2cqw;
        }
        .category-trail-demo .row small {
          font-size: 3.2cqw;
          line-height: 1;
        }
        .category-trail-demo .row-empty {
          padding: 3cqw 1cqw;
          font-size: 3.8cqw;
        }
      `}</style>
      <GrowingCategoryTrail
        autoOpen
        className="mt-[1cqw]"
        itemNoun="item"
        items={items}
        rootLabel="Menu"
        rowsLabel="Menu items"
        title="Menu sections"
      />
    </div>
  );
}
