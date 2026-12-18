// deck.js — suits, card shapes and deck building for Ember Duel.
// A card is { id, kind, suit, value }. kind is 'plain', 'wild' or 'shield'.

export const SUITS = {
  fire:  { name: 'Fire',  color: '#e2483d', deep: '#a52a20', beats: 'leaf'  },
  leaf:  { name: 'Leaf',  color: '#3f9e4d', deep: '#256b31', beats: 'stone' },
  stone: { name: 'Stone', color: '#96754a', deep: '#65502f', beats: 'water' },
  water: { name: 'Water', color: '#2f7fd0', deep: '#1c568f', beats: 'fire'  },
};

// The cycle the whole game turns on, in display order.
export const SUIT_CYCLE = ['fire', 'leaf', 'stone', 'water'];

// Inline SVG path per suit: shape carries the suit even without colour.
export const SUIT_ICON = {
  fire: 'M50 2 c2 15 19 25 26 41 6 14 3 29-7 39-10 11-30 11-39 0C20 71 18 56 26 42c4-8 11-13 13-24 5 7 8 11 10 17 2-12 1-23 1-33 Z',
  leaf: 'M88 12 C50 14 18 34 14 78 c-1 8 2 12 10 11 C66 84 88 52 88 12 Z M24 80 C40 56 58 38 80 24',
  stone: 'M50 8 L90 36 L76 88 L24 88 L10 36 Z M50 8 L34 44 L66 44 Z M34 44 L24 88 M66 44 L76 88',
  water: 'M50 6 C60 28 84 46 84 68 a34 30 0 1 1 -68 0 C16 46 40 28 50 6 Z',
  wild: 'M50 6 L60 38 L94 38 L66 58 L76 92 L50 71 L24 92 L34 58 L6 38 L40 38 Z',
  shield: 'M50 6 L86 18 V48 C86 74 70 88 50 96 C30 88 14 74 14 48 V18 Z M50 20 V82',
};

let nextId = 1;
function makeCard(kind, suit, value) {
  return { id: nextId++, kind, suit, value };
}

// One duellist's deck: values 2..9 in every suit (32 plain), plus two
// Wild Embers that copy-and-burn and two Shields that cancel a multiplier.
export function buildDeck() {
  const cards = [];
  for (const suit of SUIT_CYCLE) {
    for (let value = 2; value <= 9; value++) cards.push(makeCard('plain', suit, value));
  }
  cards.push(makeCard('wild', 'fire', 5));
  cards.push(makeCard('wild', 'fire', 6));
  cards.push(makeCard('shield', 'stone', 4));
  cards.push(makeCard('shield', 'stone', 5));
  return cards;
}

// Small deterministic RNG so a seed always deals the same duel.
export function seededRandom(seed) {
  let a = (seed >>> 0) || 1;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(cards, random) {
  const out = cards.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function cardLabel(card) {
  if (card.kind === 'wild') return `Wild Ember ${card.value}`;
  if (card.kind === 'shield') return `Shield ${card.value}`;
  return `${SUITS[card.suit].name} ${card.value}`;
}
