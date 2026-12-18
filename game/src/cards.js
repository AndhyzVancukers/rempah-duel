// Card catalogue for Rempah Duel: four spice suits, each with its own job.
// Chili hits, turmeric guards and mends, lemongrass draws and fuels,
// tamarind poisons and weakens. Playing two cards of one suit in a turn
// triggers that suit's synergy, so a hand is always a small puzzle.

export const SUITS = {
  chili:     { name: 'Chili',     icon: '🌶', color: '#e5484d', dark: '#7a1f24',
               synergy: 'Second chili this turn: +3 damage on it.' },
  turmeric:  { name: 'Turmeric',  icon: '🫚', color: '#f2a81d', dark: '#7c5205',
               synergy: 'Second turmeric this turn: +4 shield.' },
  lemongrass:{ name: 'Lemongrass',icon: '🌿', color: '#46a758', dark: '#1f4d2a',
               synergy: 'Second lemongrass this turn: draw a card.' },
  tamarind:  { name: 'Tamarind',  icon: '🫘', color: '#8e6bc8', dark: '#432a6b',
               synergy: 'Second tamarind this turn: +2 poison.' },
};

// kind: damage | shield | heal | draw | energy | poison | weaken | combo
export const CARDS = [
  { id: 'sambal-spark',   suit: 'chili',      name: 'Sambal Spark',    cost: 1, value: 4,  kind: 'damage', text: 'Deal 4 damage.' },
  { id: 'rawit-rush',     suit: 'chili',      name: 'Rawit Rush',      cost: 2, value: 7,  kind: 'damage', text: 'Deal 7 damage.' },
  { id: 'lava-ladle',     suit: 'chili',      name: 'Lava Ladle',      cost: 3, value: 11, kind: 'damage', text: 'Deal 11 damage.' },
  { id: 'ember-feast',    suit: 'chili',      name: 'Ember Feast',     cost: 2, value: 5,  kind: 'combo',  text: 'Deal 5 damage, gain 4 shield.', shield: 4 },
  { id: 'golden-guard',   suit: 'turmeric',   name: 'Golden Guard',    cost: 1, value: 6,  kind: 'shield', text: 'Gain 6 shield.' },
  { id: 'turmeric-wall',  suit: 'turmeric',   name: 'Turmeric Wall',   cost: 2, value: 11, kind: 'shield', text: 'Gain 11 shield.' },
  { id: 'jamu-tonic',     suit: 'turmeric',   name: 'Jamu Tonic',      cost: 2, value: 7,  kind: 'heal',   text: 'Heal 7 HP.' },
  { id: 'sunrise-broth',  suit: 'turmeric',   name: 'Sunrise Broth',   cost: 3, value: 6,  kind: 'combo',  text: 'Heal 6 HP, gain 6 shield.', shield: 6 },
  { id: 'lemongrass-tea', suit: 'lemongrass', name: 'Lemongrass Tea',  cost: 1, value: 2,  kind: 'draw',   text: 'Draw 2 cards.' },
  { id: 'market-breeze',  suit: 'lemongrass', name: 'Market Breeze',   cost: 0, value: 1,  kind: 'energy', text: 'Gain 1 energy, draw 1.', draw: 1 },
  { id: 'river-current',  suit: 'lemongrass', name: 'River Current',   cost: 2, value: 2,  kind: 'energy', text: 'Gain 2 energy.' },
  { id: 'green-surge',    suit: 'lemongrass', name: 'Green Surge',     cost: 2, value: 3,  kind: 'draw',   text: 'Draw 3 cards.' },
  { id: 'sour-needle',    suit: 'tamarind',   name: 'Sour Needle',     cost: 1, value: 3,  kind: 'poison', text: 'Apply 3 poison.' },
  { id: 'tamarind-hex',   suit: 'tamarind',   name: 'Tamarind Hex',    cost: 2, value: 5,  kind: 'poison', text: 'Apply 5 poison.' },
  { id: 'bitter-bargain', suit: 'tamarind',   name: 'Bitter Bargain',  cost: 1, value: 3,  kind: 'weaken', text: 'Rival loses 3 energy next turn.' },
  { id: 'dusk-vinegar',   suit: 'tamarind',   name: 'Dusk Vinegar',    cost: 3, value: 4,  kind: 'combo',  text: 'Deal 4 damage, apply 4 poison.', poison: 4 },
];

export function cardById(id) {
  return CARDS.find((c) => c.id === id);
}

// A 26-card deck: cheap cards twice, heavy cards once, so hands mix plans.
export function buildDeck() {
  const deck = [];
  for (const card of CARDS) {
    deck.push(card.id);
    if (card.cost <= 2) deck.push(card.id);
  }
  return deck;
}
