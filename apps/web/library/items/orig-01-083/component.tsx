import "./bilingual-dish-line.css";

export type BilingualDishLineProps = {
  name: string;
  nameLang: string;
  translation: string;
  translationLang: string;
  price: number;
  locale?: string;
  currency?: string;
  leading?: "name" | "translation";
  className?: string;
};

export default function BilingualDishLine({
  name,
  nameLang,
  translation,
  translationLang,
  price,
  locale = "en-GB",
  currency = "GBP",
  leading = "name",
  className = "",
}: BilingualDishLineProps) {
  const formattedPrice = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(price);

  const original = (
    <span className="bdl-primary" key="original">
      <bdi lang={nameLang} dir="auto">
        {name}
      </bdi>
    </span>
  );
  const translated = (
    <span className="bdl-secondary" key="translation">
      <bdi lang={translationLang} dir="auto">
        {translation}
      </bdi>
    </span>
  );

  return (
    <div className={`bdl ${className}`.trim()}>
      <div className="bdl-text">{leading === "translation" ? [translated, original] : [original, translated]}</div>
      <span className="bdl-rule" aria-hidden="true" />
      <span className="bdl-price">
        <bdi>{formattedPrice}</bdi>
      </span>
    </div>
  );
}
