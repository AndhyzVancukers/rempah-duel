// Nara the Rival: a readable opponent. Her intent line tells the player
// what her hand wants to do, and her picks follow plain priorities the
// player can counter: finish a weak player, guard when hurt, poison
// early, draw when empty-handed, otherwise hit as hard as energy allows.

import { cardById } from './cards.js';

export function rivalIntent(state) {
  const { rival, player } = state;
  const cards = rival.hand.map(cardById);
  const affordable = cards.filter((c) => c.cost <= rival.maxEnergy);
  if (affordable.some((c) => (c.kind === 'damage' || c.kind === 'combo') && c.value >= player.hp + player.shield)) {
    return '⚔ Intent: going for the finish!';
  }
  if (rival.hp <= 12 && affordable.some((c) => c.kind === 'heal' || c.kind === 'shield')) {
    return '🛡 Intent: guarding and mending.';
  }
  if (affordable.some((c) => c.kind === 'poison') && player.poison < 4) {
    return '🫘 Intent: brewing poison.';
  }
  if (rival.hand.length <= 2 && affordable.some((c) => c.kind === 'draw')) {
    return '🌿 Intent: restocking her hand.';
  }
  if (affordable.some((c) => c.kind === 'damage' || c.kind === 'combo')) {
    return '🌶 Intent: attacking with chili.';
  }
  return '🍵 Intent: gathering strength.';
}

// Score a card for the rival right now; higher plays first.
function scoreCard(state, card) {
  const { rival, player } = state;
  let score = 0;
  if (card.kind === 'damage' || card.kind === 'combo') {
    score += card.value * 2;
    if (card.value >= player.hp + player.shield) score += 100;
    if (card.shield) score += card.shield;
    if (card.poison) score += card.poison * 2;
  } else if (card.kind === 'poison') {
    score += card.value * 2 + (state.round <= 4 ? 4 : 0);
  } else if (card.kind === 'shield') {
    score += card.value * (rival.hp <= 14 ? 1.6 : 0.8);
  } else if (card.kind === 'heal') {
    score += Math.min(card.value, 30 - rival.hp) * 1.8;
    if (card.shield) score += card.shield * 0.8;
  } else if (card.kind === 'draw') {
    score += rival.hand.length <= 3 ? 9 : 4;
  } else if (card.kind === 'energy') {
    score += 6;
  } else if (card.kind === 'weaken') {
    score += 5;
  }
  // Chasing a suit synergy is worth a nudge, like it is for the player.
  if ((rival.suitsPlayed[card.suit] || 0) === 1) score += 5;
  return score - card.cost;
}

// Index of the next card the rival plays, or -1 when she is done.
export function rivalPick(state) {
  const { rival } = state;
  let best = -1;
  let bestScore = 2; // she holds cards that are not worth playing yet
  rival.hand.forEach((id, i) => {
    const card = cardById(id);
    if (card.cost > rival.energy) return;
    const s = scoreCard(state, card);
    if (s > bestScore) { bestScore = s; best = i; }
  });
  return best;
}
