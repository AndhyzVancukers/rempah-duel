// Game state and rules for Rempah Duel. Pure logic, no DOM: the renderer
// reads this state, the AI picks moves from it, and every rule that can
// end the game lives here so the screens can never disagree.

import { buildDeck, cardById } from './cards.js';

export const MAX_HP = 30;
export const HAND_LIMIT = 7;

function shuffled(ids, rng) {
  const a = [...ids];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function newFighter(name) {
  return {
    name, hp: MAX_HP, shield: 0, poison: 0, energy: 0, maxEnergy: 3,
    weakenNext: 0, deck: [], hand: [], discard: [], suitsPlayed: {},
  };
}

export function newGame(rng = Math.random) {
  const state = {
    phase: 'title', // title | player | rival | over
    round: 1,
    player: newFighter('You'),
    rival: newFighter('Nara the Rival'),
    log: [],
    winner: null,
    stats: { cardsPlayed: 0, damageDealt: 0, biggestHit: 0 },
    rng,
  };
  for (const f of [state.player, state.rival]) {
    f.deck = shuffled(buildDeck(), rng);
    drawCards(state, f, 5);
  }
  return state;
}

export function drawCards(state, fighter, n) {
  let drawn = 0;
  while (drawn < n && fighter.hand.length < HAND_LIMIT) {
    if (fighter.deck.length === 0) {
      if (fighter.discard.length === 0) break;
      fighter.deck = shuffled(fighter.discard, state.rng);
      fighter.discard = [];
    }
    fighter.hand.push(fighter.deck.pop());
    drawn++;
  }
  return drawn;
}

function logLine(state, text) {
  state.log.unshift(text);
  if (state.log.length > 6) state.log.pop();
}

// Damage eats shield first; returns the HP actually lost.
export function dealDamage(state, target, amount) {
  const absorbed = Math.min(target.shield, amount);
  target.shield -= absorbed;
  const lost = amount - absorbed;
  target.hp = Math.max(0, target.hp - lost);
  return lost;
}

function checkEnd(state) {
  if (state.rival.hp <= 0 && state.player.hp > 0) state.winner = 'player';
  else if (state.player.hp <= 0) state.winner = 'rival';
  if (state.winner) state.phase = 'over';
  return Boolean(state.winner);
}

export function canPlay(state, fighter, cardId) {
  const card = cardById(cardId);
  return card && fighter.energy >= card.cost && state.phase !== 'over';
}

// Play one card from a fighter's hand against the other. Returns a list of
// effect events ({type, amount, target}) so the renderer can animate them.
export function playCard(state, actor, foe, handIndex) {
  const cardId = actor.hand[handIndex];
  const card = cardById(cardId);
  if (!card || actor.energy < card.cost) return null;
  actor.energy -= card.cost;
  actor.hand.splice(handIndex, 1);
  actor.discard.push(cardId);
  const events = [{ type: 'play', card, actor: actor.name }];

  const suitCount = (actor.suitsPlayed[card.suit] || 0) + 1;
  actor.suitsPlayed[card.suit] = suitCount;
  const synergy = suitCount === 2;
  if (synergy) events.push({ type: 'synergy', suit: card.suit, actor: actor.name });

  const hit = (amount) => {
    const total = amount + (synergy && card.suit === 'chili' ? 3 : 0);
    const lost = dealDamage(state, foe, total);
    events.push({ type: 'damage', amount: total, lost, target: foe.name });
    if (actor === state.player) {
      state.stats.damageDealt += lost;
      state.stats.biggestHit = Math.max(state.stats.biggestHit, lost);
    }
  };
  const guard = (amount) => {
    const total = amount + (synergy && card.suit === 'turmeric' ? 4 : 0);
    actor.shield += total;
    events.push({ type: 'shield', amount: total, target: actor.name });
  };
  const poison = (amount) => {
    const total = amount + (synergy && card.suit === 'tamarind' ? 2 : 0);
    foe.poison += total;
    events.push({ type: 'poison', amount: total, target: foe.name });
  };

  if (card.kind === 'damage') hit(card.value);
  else if (card.kind === 'shield') guard(card.value);
  else if (card.kind === 'heal') {
    const healed = Math.min(MAX_HP - actor.hp, card.value);
    actor.hp += healed;
    events.push({ type: 'heal', amount: healed, target: actor.name });
    if (card.shield) guard(card.shield);
  } else if (card.kind === 'draw') {
    const n = drawCards(state, actor, card.value);
    events.push({ type: 'draw', amount: n, target: actor.name });
  } else if (card.kind === 'energy') {
    actor.energy += card.value;
    events.push({ type: 'energy', amount: card.value, target: actor.name });
    if (card.draw) drawCards(state, actor, card.draw);
  } else if (card.kind === 'poison') poison(card.value);
  else if (card.kind === 'weaken') {
    foe.weakenNext += card.value;
    events.push({ type: 'weaken', amount: card.value, target: foe.name });
  } else if (card.kind === 'combo') {
    hit(card.value);
    if (card.shield) guard(card.shield);
    if (card.poison) poison(card.poison);
  }
  if (synergy && card.suit === 'lemongrass') {
    drawCards(state, actor, 1);
    events.push({ type: 'draw', amount: 1, target: actor.name });
  }
  if (actor === state.player) state.stats.cardsPlayed++;
  logLine(state, `${actor.name} played ${card.name}.`);
  checkEnd(state);
  return events;
}

// Start a fighter's turn: poison ticks (ignoring shield), energy refills,
// one card drawn. Returns events for animation.
export function beginTurn(state, fighter) {
  const events = [];
  fighter.suitsPlayed = {};
  if (fighter.poison > 0) {
    fighter.hp = Math.max(0, fighter.hp - fighter.poison);
    events.push({ type: 'poison-tick', amount: fighter.poison, target: fighter.name });
    logLine(state, `${fighter.name} takes ${fighter.poison} poison damage.`);
    fighter.poison = Math.max(0, fighter.poison - 1);
    if (checkEnd(state)) return events;
  }
  fighter.maxEnergy = Math.min(7, 2 + state.round);
  fighter.energy = Math.max(0, fighter.maxEnergy - fighter.weakenNext);
  if (fighter.weakenNext > 0) {
    events.push({ type: 'weaken-tick', amount: fighter.weakenNext, target: fighter.name });
    fighter.weakenNext = 0;
  }
  drawCards(state, fighter, 1);
  return events;
}

export function startMatch(state) {
  state.phase = 'player';
  state.round = 1;
  beginTurn(state, state.player);
  logLine(state, 'The duel begins. Play cards, then end your turn.');
}
