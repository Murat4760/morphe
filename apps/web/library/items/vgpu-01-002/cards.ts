// Menu content carried by the upstream liquid-layout card registry. `hue` keeps
// the original two-colour liquid blend: cool blue for lighter plates, violet
// for warmer ones where neighbouring cards merge.

export type CardTone = 'cool' | 'warm';

export interface CardData {
  readonly id: string;
  readonly tone: CardTone;
  readonly title: string;
  readonly line: string;
  readonly price: string;
  readonly hue: number;
}

export const CARDS: readonly CardData[] = [
  {
    id: 'trout',
    tone: 'cool',
    title: 'Baked trout',
    line: 'Charred leeks and lemon butter',
    price: '£18',
    hue: 0,
  },
  {
    id: 'mushrooms',
    tone: 'warm',
    title: 'Mushroom toast',
    line: 'Garlic cream on sourdough',
    price: '£11',
    hue: 1,
  },
  {
    id: 'chicken',
    tone: 'cool',
    title: 'Roast chicken',
    line: 'Cider gravy and thyme potatoes',
    price: '£16',
    hue: 0.2,
  },
  {
    id: 'plum',
    tone: 'warm',
    title: 'Plum tart',
    line: 'Brown sugar and cold cream',
    price: '£8',
    hue: 0.85,
  },
];

export const CARD_BY_ID: ReadonlyMap<string, CardData> = new Map(CARDS.map((card) => [card.id, card]));
