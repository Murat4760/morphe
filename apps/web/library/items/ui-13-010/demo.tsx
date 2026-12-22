"use client";

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "./component";

const triggerClass =
  "h-[9cqw] rounded-[1.8cqw] bg-transparent px-[3.5cqw] text-[4.2cqw] font-semibold text-ink hover:bg-plate hover:text-ink focus:bg-plate focus:text-ink data-[state=open]:bg-plate/70 data-[state=open]:text-ink";
const linkClass =
  "rounded-[1.5cqw] bg-transparent p-[2.2cqw] text-[4.1cqw] leading-tight text-ink hover:bg-plate hover:text-ink focus:bg-plate focus:text-ink";

function MenuLink({ href, title, note }: { href: string; title: string; note: string }) {
  return (
    <li>
      <NavigationMenuLink href={href} className={linkClass}>
        <span className="font-semibold">{title}</span>
        <span className="text-[3.6cqw] text-steel">{note}</span>
      </NavigationMenuLink>
    </li>
  );
}

export default function Demo() {
  return (
    <div className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="absolute inset-x-0 top-[3cqw] flex justify-center">
        <NavigationMenu defaultValue="menu" className="z-10 text-ink">
          <NavigationMenuList className="gap-[1cqw]">
            <NavigationMenuItem value="menu">
              <NavigationMenuTrigger className={triggerClass}>Menu</NavigationMenuTrigger>
              <NavigationMenuContent className="p-[1.5cqw]">
                <ul className="grid w-[64cqw] gap-[0.8cqw]">
                  <MenuLink href="#mains" title="Mains" note="Baked hake £19 · gnocchi £16" />
                  <MenuLink href="#drinks" title="Drinks" note="House wine £7 a glass" />
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
            <NavigationMenuItem value="visit">
              <NavigationMenuTrigger className={triggerClass}>Visit</NavigationMenuTrigger>
              <NavigationMenuContent className="p-[1.5cqw]">
                <ul className="grid w-[54cqw] gap-[0.8cqw]">
                  <MenuLink href="#hours" title="Hours" note="Lunch 12:00 · dinner 18:00" />
                  <MenuLink href="#book" title="Book" note="Book online or call 020 7946 0100" />
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      </div>
    </div>
  );
}
