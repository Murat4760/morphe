import Link from "next/link";

export default function NotFound() {
  return (
    <div className="m-shell m-wrap pt-14 sm:pt-24">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4">
        <span className="m-num text-m-36 leading-[1.1]">404</span>
        <div>
          <h1 className="m-title text-m-36">Nothing here</h1>
          <p className="mt-3 text-m-ink-2">This address does not match a page.</p>
          <Link href="/library" className="m-btn mt-8">
            Open the library
          </Link>
        </div>
      </div>
    </div>
  );
}
