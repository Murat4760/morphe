import "./dot-leader-price-line.css";

type DotLeaderPriceLineProps = {
  name: string;
  price: number;
  locale?: string;
  currency?: string;
  className?: string;
};

export default function DotLeaderPriceLine({
  name,
  price,
  locale = "en-US",
  currency = "USD",
  className = "",
}: DotLeaderPriceLineProps) {
  const formattedPrice = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
  }).format(price);

  return (
    <div className={`mo-price-line ${className}`}>
      <span className="mo-price-line-name">{name}</span>
      <span className="mo-price-line-leader" aria-hidden="true" />
      <span className="mo-price-line-value">{formattedPrice}</span>
    </div>
  );
}
