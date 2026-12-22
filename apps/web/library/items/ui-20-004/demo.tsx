import DestinationPostcard from "./component";

export default function Demo() {
  return (
    <div className="@container h-full w-full">
      <div className="flex h-full w-full items-start justify-center overflow-hidden bg-paper pt-[2cqw] text-ink">
        <style>{`
        .postcard-demo {
          width: 88cqw !important;
          height: 50cqw !important;
          border-radius: 3cqw !important;
          padding: 4cqw !important;
        }
        .postcard-demo > p:first-of-type {
          font-size: 4.2cqw !important;
          line-height: 1.1 !important;
        }
        .postcard-demo > h3 {
          margin-top: 0.8cqw !important;
          font-size: 6.8cqw !important;
          line-height: 1.05 !important;
          letter-spacing: -0.02em !important;
        }
        .postcard-demo > p:last-of-type {
          margin-top: 1cqw !important;
          font-size: 4cqw !important;
          line-height: 1.18 !important;
        }
        `}</style>
        <DestinationPostcard
          className="postcard-demo"
          meta="2 hours · from 450 kr"
          title="Bread workshop at the counter"
          description="Shape, bake and share one loaf with the kitchen team."
          imageSrc="/library/samples/06.webp"
          imageAlt=""
          width={1200}
          height={900}
          href="#bread-workshop"
        />
      </div>
    </div>
  );
}
