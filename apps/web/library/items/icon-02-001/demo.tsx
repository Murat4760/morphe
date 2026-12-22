import SocialLinks, { type SocialLinkItem } from "./component";

const links: SocialLinkItem[] = [
  { kind: "instagram", href: "https://www.instagram.com/", label: "Instagram" },
  { kind: "whatsapp", href: "https://wa.me/0000000000", label: "WhatsApp" },
  { kind: "google-maps", href: "https://maps.google.com/", label: "Google Maps" },
  { kind: "tripadvisor", href: "https://www.tripadvisor.com/", label: "Tripadvisor" },
];

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full items-start justify-center px-[4cqw] pt-[6cqw] pb-[max(64px,20cqw)] text-[5cqw]">
        <section className="shelf w-full p-[2.5cqw]" aria-label="Contact and reviews">
          <div className="flex items-baseline justify-between gap-[2cqw]">
            <h2 className="text-[1em] font-bold leading-tight">Contact and reviews</h2>
            <a href="tel:0000000000" className="text-[0.82em] font-semibold text-ink">000 000 0000</a>
          </div>
          <SocialLinks links={links} iconOnly className="mt-[2cqw]" />
        </section>
      </div>
    </div>
  );
}
