import { Safari } from "./component";

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full items-start justify-center px-[4cqw] pt-[5cqw]">
        <div className="w-[78cqw]">
          <Safari
            className="w-full drop-shadow-[0_1.2cqw_2cqw_rgba(20,24,26,0.14)]"
            imageSrc="/library/samples/01.webp"
            mode="default"
            url="/menu"
          />
        </div>
      </div>
    </div>
  );
}
