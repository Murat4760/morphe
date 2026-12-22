import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ArrowIndentMenuItem {
  label: string;
  href: string;
}

export interface ArrowIndentMenuProps {
  menuItems: ArrowIndentMenuItem[];
  className?: string;
  activeIndex?: number;
}

export default function ArrowIndentMenu({
  menuItems,
  className,
  activeIndex = -1,
}: ArrowIndentMenuProps) {
  return (
    <nav aria-label="Sections" className={cn("flex min-w-fit flex-col gap-2 overflow-hidden px-10", className)}>
      {menuItems.map((item, index) => {
        const active = index === activeIndex;
        return (
          <a
            key={item.label}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className="group/menu flex min-h-[38px] cursor-pointer items-center gap-3 *:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-current"
          >
            <ArrowRight
              aria-hidden="true"
              className={cn(
                "size-9 shrink-0 -translate-x-full text-steel opacity-0 transition-[transform,color,opacity] duration-300 ease-out group-hover/menu:translate-x-0 group-hover/menu:text-ink group-hover/menu:opacity-100 group-focus-visible/menu:translate-x-0 group-focus-visible/menu:text-ink group-focus-visible/menu:opacity-100 motion-reduce:transition-none",
                active && "translate-x-0 text-ink opacity-100",
              )}
            />
            <span
              className={cn(
                "z-10 -translate-x-12 whitespace-nowrap text-4xl font-semibold tracking-tight text-steel transition-[transform,color] duration-300 ease-out group-hover/menu:translate-x-0 group-hover/menu:text-ink group-focus-visible/menu:translate-x-0 group-focus-visible/menu:text-ink motion-reduce:transition-none",
                active && "translate-x-0 text-ink",
              )}
            >
              {item.label}
            </span>
          </a>
        );
      })}
    </nav>
  );
}
