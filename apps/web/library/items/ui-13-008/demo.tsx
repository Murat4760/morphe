"use client";

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./component";

function Included() {
  return (
    <>
      <svg
        aria-hidden="true"
        className="mx-auto size-[3.5cqw] text-ink"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2.4"
        viewBox="0 0 24 24"
      >
        <path d="m4.5 12.75 6 6 9-13.5" />
      </svg>
      <span className="sr-only">Included</span>
    </>
  );
}

function NotIncluded() {
  return (
    <>
      <span aria-hidden="true" className="text-steel">&mdash;</span>
      <span className="sr-only">Not included</span>
    </>
  );
}

function Value({ included }: { included: boolean }) {
  return included ? <Included /> : <NotIncluded />;
}

const groups = [
  {
    label: "Food",
    rows: [
      { feature: "Shared mezze", values: [true, true, true] },
      { feature: "Main course", values: [true, true, true] },
    ],
  },
  {
    label: "Service",
    rows: [
      { feature: "Private room", values: [false, true, true] },
      { feature: "Dedicated staff", values: [false, false, true] },
    ],
  },
];

const packages = [
  { name: "Supper", price: "£45" },
  { name: "Celebration", price: "£68" },
  { name: "Full evening", price: "£92" },
];

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full items-start justify-center pb-[max(64px,22cqw)]">
        <section className="shelf mt-[2cqw] w-[94cqw] p-[1.7cqw]" aria-labelledby="event-comparison">
          <div aria-labelledby="event-comparison" className="relative overflow-x-auto" role="region" tabIndex={0}>
            <Table className="caption-top text-[3.15cqw] leading-tight">
              <TableCaption
                className="display mb-[1.1cqw] mt-0 text-left text-[4.8cqw] leading-none text-ink"
                id="event-comparison"
              >
                Compare event packages
              </TableCaption>
              <TableHeader>
                <TableRow className="border-ink">
                  <TableHead className="h-auto w-[39%] px-[0.8cqw] py-[0.8cqw] text-[2.8cqw] uppercase tracking-[0.04em]">
                    <span className="sr-only">Feature</span>
                  </TableHead>
                  {packages.map((item) => (
                    <TableHead
                      className="h-auto px-[0.5cqw] py-[0.8cqw] text-center align-middle"
                      key={item.name}
                      scope="col"
                    >
                      <span className="block text-[2.8cqw] leading-tight">{item.name}</span>
                      <span className="mt-[0.2cqw] block text-[2.8cqw] font-semibold leading-tight text-steel">
                        {item.price}
                      </span>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              {groups.map((group) => (
                <TableBody key={group.label}>
                  <TableRow className="border-rail bg-paper hover:bg-paper">
                    <TableHead
                      className="h-auto px-[0.8cqw] py-[0.65cqw] text-[2.9cqw] font-semibold uppercase tracking-[0.04em]"
                      colSpan={4}
                      scope="colgroup"
                    >
                      {group.label}
                    </TableHead>
                  </TableRow>
                  {group.rows.map((row) => (
                    <TableRow className="border-rail" key={row.feature}>
                      <TableHead
                        className="h-auto whitespace-normal px-[0.8cqw] py-[0.8cqw] font-medium leading-tight"
                        scope="row"
                      >
                        {row.feature}
                      </TableHead>
                      {row.values.map((included, index) => (
                        <TableCell
                          className="whitespace-normal px-[0.5cqw] py-[0.8cqw] text-center leading-tight"
                          key={packages[index].name}
                        >
                          <Value included={included} />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              ))}
            </Table>
          </div>
        </section>
      </div>
    </div>
  );
}
