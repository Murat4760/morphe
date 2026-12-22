import FoodPhotoFinish from './component';

export default function Demo() {
  return (
    <div className="@container relative h-full w-full overflow-hidden bg-[#17120d] text-white">
      <FoodPhotoFinish compare initialSplit={0.62} />
      <div className="pointer-events-none absolute left-1/2 top-[4cqw] max-w-[58cqw] -translate-x-1/2 rounded-[3cqw] border border-white/20 bg-black/32 px-[4.5cqw] py-[2.8cqw] text-center shadow-xl backdrop-blur-sm">
        <p className="whitespace-nowrap text-[5cqw] font-semibold leading-tight">Baked hake</p>
      </div>
    </div>
  );
}
