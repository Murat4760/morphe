import Link from "next/link";
import { kitNames } from "@/library/index.generated";
import { weightLabel } from "@/library/display";
import type { Item } from "@/library/types";
import { useCart } from "./cart";
import CopyTextButton from "./CopyTextButton";
import Preview from "./Preview";

export default function LibraryCard({ item }: { item: Item }) {
  const cart = useCart();
  const inCart = cart.has(item.id);
  const detailHref = `/library/${item.id.toLowerCase()}`;
  return (
    <article className="min-w-0" data-library-card={item.id}>
      <div className="m-plate m-specimen aspect-[4/3] overflow-hidden">
        <Preview item={item} />
      </div>
      <div className="m-entry mt-3">
        <span className="m-num" data-chosen={inCart ? "true" : undefined}>
          {item.n}
        </span>
        <div className="min-w-0">
          <h2 className="font-semibold leading-snug">
            <Link href={detailHref} prefetch={false} className="m-link">
              {item.name}
            </Link>
          </h2>
          <p className="mt-1 flex flex-wrap items-baseline gap-x-2 text-m-15 text-m-muted">
            <span className="m-code">{item.id}</span>
            <span className="badge m-tag">{weightLabel(item.weight)}</span>
          </p>
          <p className="text-m-15 text-m-muted">
            {kitNames[item.kit] ?? item.kit} · {item.licence}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="m-btn m-btn-quiet px-3"
              onClick={() => (inCart ? cart.remove(item.id) : cart.add(item.id))}
            >
              {inCart ? "Remove" : "Add to cart"} <span className="sr-only">{item.name}</span>
            </button>
            <CopyTextButton text={item.id} className="m-btn m-btn-quiet px-3">
              Copy ID <span className="sr-only">{item.name}</span>
            </CopyTextButton>
            <Link href={detailHref} prefetch={false} className="m-link px-2 py-2.5 text-m-15">
              Open <span className="sr-only">{item.name}</span>
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
