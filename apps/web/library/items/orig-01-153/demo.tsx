import WoodTableTop from "./component";

export default function Demo() {
  return (
    <WoodTableTop boardWidth={62} tone="oak" wear={0.42} seed={8}>
      <div className="@container h-full w-full">
        <div className="flex h-full w-full items-center justify-center p-[4cqw] pb-[22cqw]">
          <div className="w-[58cqw] rounded-[1.1cqw] border border-ink bg-paper px-[3cqw] py-[2.4cqw] text-center text-ink shadow-[0_1.3cqw_2.6cqw_rgb(20_24_26/0.24)]">
            <p className="m-0 text-[4.5cqw] font-extrabold leading-none tracking-[-0.02em]">
              Lunch menu
            </p>
            <p className="m-0 mt-[0.8cqw] text-[3.2cqw] font-semibold leading-none text-steel">
              Served until 3 pm
            </p>
          </div>
        </div>
      </div>
    </WoodTableTop>
  );
}
