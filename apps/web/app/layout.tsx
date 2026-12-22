import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Archivo, IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import LibraryProviders from "@/components/library/providers";
import { CartButton } from "@/components/library/cart";
import SiteNav from "@/components/shell/SiteNav";
import { fullDate, loadKits } from "@/lib/catalog";
import "./globals.css";

const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], weight: "variable", axes: ["wdth"] });
const plexSans = IBM_Plex_Sans({ variable: "--font-plex-sans", subsets: ["latin"], weight: ["400", "600"] });
const plexMono = IBM_Plex_Mono({ variable: "--font-plex-mono", subsets: ["latin"], weight: ["400", "600"] });

export const metadata: Metadata = {
  title: { default: "Morphe", template: "%s | Morphe" },
  description: "An open source library of interface components for restaurant and small-business demo sites.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const { generated } = loadKits();
  return (
    <html lang="en" className={`${archivo.variable} ${plexSans.variable} ${plexMono.variable}`}>
      <body className="flex min-h-screen flex-col bg-m-ground">
        <LibraryProviders>
          <header className="m-shell border-b border-m-rule">
            <a href="#main" className="m-skip">
              Skip to content
            </a>
            <div className="m-wrap flex flex-wrap items-center justify-between gap-x-10 pt-3 sm:min-h-16 sm:flex-nowrap sm:justify-start sm:pt-0">
              <Link href="/" className="m-wordmark py-2" aria-label="Morphe, home">
                Morphe
              </Link>
              <SiteNav />
              <div className="sm:ml-auto">
                <CartButton />
              </div>
            </div>
          </header>
          <main id="main" className="flex-1">
            {children}
          </main>
          <footer className="m-shell mt-20 border-t border-m-rule sm:mt-32">
            <div className="m-wrap flex flex-wrap justify-between gap-x-10 gap-y-2 py-6 text-m-15 text-m-muted">
              <p>Morphe is open source under the MIT licence. Data from {fullDate(generated)}.</p>
              <p>
                Type: Archivo, IBM Plex Sans and IBM Plex Mono, the faces of the previews. The home title is form 12,{" "}
                <Link href="/library/ui-01-001" className="m-link text-m-muted">
                  Text effect
                </Link>
                .
              </p>
            </div>
          </footer>
        </LibraryProviders>
      </body>
    </html>
  );
}
