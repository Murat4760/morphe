import type { Metadata } from "next";
import { notFound } from "next/navigation";
import FrameDemo from "@/components/library/FrameDemo";
import { items } from "@/library/index.generated";

export const dynamicParams = false;

export function generateStaticParams() {
  return items.map((item) => ({ id: item.id.toLowerCase() }));
}

export const metadata: Metadata = { title: "Library frame" };

export default async function LibraryFramePage({ params }: PageProps<"/library/frame/[id]">) {
  const { id } = await params;
  const item = items.find((entry) => entry.id.toLowerCase() === id);
  if (!item) notFound();
  return (
    <>
      <style>{`body>header,body>footer{display:none!important}body>main{max-width:none!important;padding:0!important}`}</style>
      <div className="m-specimen fixed inset-0 z-[100] h-screen w-screen overflow-hidden bg-paper">
        <FrameDemo item={item} />
      </div>
    </>
  );
}
