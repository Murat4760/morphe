"use client";

import "./printable-menu-sheet.css";

export type PrintableMenuItem = {
  name: string;
  detail?: string;
  price: number;
};

export type PrintableMenuSection = {
  title: string;
  note?: string;
  items: PrintableMenuItem[];
};

type PrintableMenuSheetProps = {
  title?: string;
  subtitle?: string;
  sections: PrintableMenuSection[];
  footerNote?: string;
  locale?: string;
  currency?: string;
  printButtonLabel?: string;
  onPrint?: () => void;
  className?: string;
};

function formatPrice(price: number, locale: string, currency: string) {
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: price % 1 === 0 ? 0 : 2,
    }).format(price);
  } catch {
    return `${currency} ${price.toFixed(2)}`;
  }
}

function MenuLines({
  sections,
  locale,
  currency,
}: {
  sections: PrintableMenuSection[];
  locale: string;
  currency: string;
}) {
  if (!sections.length) {
    return <p className="pms-empty">No menu items are listed.</p>;
  }

  return (
    <div className="pms-columns">
      {sections.map((section) => (
        <section className="pms-section" key={section.title}>
          <header className="pms-section-head">
            <h3>{section.title}</h3>
            {section.note && <p>{section.note}</p>}
          </header>
          <ul>
            {section.items.map((item) => (
              <li className="pms-item" key={`${section.title}-${item.name}`}>
                <div className="pms-item-line">
                  <span className="pms-item-name">{item.name}</span>
                  <span className="pms-leader" aria-hidden="true" />
                  <span className="pms-price">{formatPrice(item.price, locale, currency)}</span>
                </div>
                {item.detail && <p className="pms-detail">{item.detail}</p>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export default function PrintableMenuSheet({
  title = "Menu",
  subtitle = "Today’s dishes",
  sections,
  footerNote = "Please tell the team about allergies before ordering.",
  locale = "en-GB",
  currency = "GBP",
  printButtonLabel = "Print menu",
  onPrint,
  className = "",
}: PrintableMenuSheetProps) {
  const printMenu = () => {
    onPrint?.();
    window.print();
  };

  return (
    <section className={`pms ${className}`.trim()} aria-label="Printable menu">
      <div className="pms-screen">
        <div className="pms-toolbar">
          <div className="pms-heading">
            <p className="pms-kicker">Paper preview</p>
            <h2>{title}</h2>
          </div>
          <button type="button" className="pms-print-button" onClick={printMenu}>
            {printButtonLabel}
          </button>
        </div>

        <article className="pms-paper" aria-label="Printable menu preview">
          <header className="pms-masthead">
            <div className="pms-masthead-title">
              <p className="pms-sheet-kicker">Menu</p>
              <h3>{title}</h3>
            </div>
            <p>{subtitle}</p>
          </header>
          <MenuLines sections={sections} locale={locale} currency={currency} />
          <footer className="pms-footer">{footerNote}</footer>
        </article>
      </div>

      <div className="pms-print-copy" aria-hidden="true">
        <article className="pms-print-sheet">
          <header className="pms-print-masthead">
            <p>Menu</p>
            <h2>{title}</h2>
            <p>{subtitle}</p>
          </header>
          <MenuLines sections={sections} locale={locale} currency={currency} />
          <footer className="pms-print-footer">{footerNote}</footer>
        </article>
      </div>
    </section>
  );
}
