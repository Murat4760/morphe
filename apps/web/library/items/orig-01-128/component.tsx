import "./clean-break-ingredient-line.css";

type CleanBreakIngredientLineProps = {
  ingredients: string[];
  className?: string;
  emptyLabel?: string;
};

export default function CleanBreakIngredientLine({
  ingredients,
  className = "",
  emptyLabel = "No ingredients listed.",
}: CleanBreakIngredientLineProps) {
  const items = ingredients.map((ingredient) => ingredient.trim()).filter(Boolean);

  if (!items.length) return <p className={`cbi-empty ${className}`.trim()}>{emptyLabel}</p>;

  return (
    <ul className={`cbi-list ${className}`.trim()}>
      {items.map((ingredient, index) => (
        <li className="cbi-item" key={`${ingredient}-${index}`}>
          <span className="cbi-dot" aria-hidden="true">
            ·
          </span>
          <span className="cbi-text">{ingredient}</span>
        </li>
      ))}
    </ul>
  );
}
