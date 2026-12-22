export default function LogoIcon({ className }: { className?: string }) {
  return (
    <span className={className} aria-hidden="true">
      <span className="flex size-full items-center justify-center rounded-full bg-current font-display text-[0.5em] font-semibold leading-none">
        <span className="text-[1.6em] text-white">M</span>
      </span>
    </span>
  );
}
