"use client";

import { FoldersIcon } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "./breadcrumb";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./dropdown-menu";

export interface CollapsedPathItem {
  label: string;
  href: string;
}

export interface CollapsedPathMenuProps {
  homeLabel?: string;
  homeHref?: string;
  currentLabel?: string;
  items?: CollapsedPathItem[];
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  portalContainer?: HTMLElement | null;
  onOpenAutoFocus?: (event: Event) => void;
}

export default function CollapsedPathMenu({
  homeLabel = "Home",
  homeHref = "#",
  currentLabel = "Breadcrumb",
  items = [],
  open,
  onOpenChange,
  portalContainer,
  onOpenAutoFocus,
}: CollapsedPathMenuProps) {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href={homeHref}>{homeLabel}</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <DropdownMenu modal={false} open={open} onOpenChange={onOpenChange}>
            <DropdownMenuTrigger className="hover:text-foreground">
              <span
                aria-hidden="true"
                className="flex size-5 items-center justify-center"
                role="presentation"
              >
                <FoldersIcon size={16} />
              </span>
              <span className="sr-only">Toggle menu</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" container={portalContainer} onOpenAutoFocus={onOpenAutoFocus}>
              {items.map((item) => (
                <DropdownMenuItem asChild key={item.label}>
                  <a href={item.href}>{item.label}</a>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>{currentLabel}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
