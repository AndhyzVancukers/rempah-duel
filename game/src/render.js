// Rendering for Rempah Duel: turns state into the table you see.
// Cards are DOM elements so values stay crisp at thumbnail size; the
// rival's hand shows patterned backs, the player's hand shows faces.

import { SUITS, cardById } from './cards.js';
import { MAX_HP } from './state.js';
import { rivalIntent } from './ai.js';

const $ = (id) => document.getElementById(id);

export function cardElement(card, opts = {}) {
  const suit = SUITS[card.suit];
  const el = document.createElement('div');
  el.className = 'card' + (opts.className ? ' ' + opts.className : '');
  el.style.setProperty('--suit', suit.color);
  el.style.setProperty('--suit-dark', suit.dark);
  el.title = `${card.name} — ${card.text} ${suit.synergy}`;
  el.innerHTML = `
    <div class="cost">${card.cost}</div>
    <div class="suit-band"><span>${suit.icon} ${suit.name.toUpperCase()}</span><span>⚡${card.cost}</span></div>
    <div class="art">${suit.icon}</div>
    <div class="card-name">${card.name}</div>
    <div class="card-text">${card.text}</div>
    <div class="value">${valueLabel(card)}</div>
    ${opts.keyHint ? `<div class="key-hint">${opts.keyHint}</div>` : ''}`;
  return el;
}

function valueLabel(card) {
  if (card.kind === 'damage' || card.kind === 'combo') return `⚔ ${card.value}`;
  if (card.kind === 'shield') return `🛡 ${card.value}`;
  if (card.kind === 'heal') return `✚ ${card.value}`;
  if (card.kind === 'poison') return `☠ ${card.value}`;
  if (card.kind === 'draw') return `🂠 +${card.value}`;
  if (card.kind === 'energy') return `⚡ +${card.value}`;
  if (card.kind === 'weaken') return `↓⚡ ${card.value}`;
  return `${card.value}`;
}

function renderFighter(portraitId, fighter, fillClass) {
  const box = $(portraitId);
  box.querySelector('.hp-fill').style.width = `${(fighter.hp / MAX_HP) * 100}%`;
  box.querySelector('.hp-text').textContent = `❤ ${fighter.hp} / ${MAX_HP}`;
  const badges = [];
  if (fighter.shield > 0) badges.push(`<span class="badge shield">🛡 ${fighter.shield} shield</span>`);
  if (fighter.poison > 0) badges.push(`<span class="badge poison">☠ ${fighter.poison} poison</span>`);
  if (fighter.weakenNext > 0) badges.push(`<span class="badge weaken">↓⚡ ${fighter.weakenNext}</span>`);
  box.querySelector('.badges').innerHTML = badges.join('');
}

export function render(state, onPlayCard) {
  $('round-badge').textContent = `Round ${state.round}`;
  renderFighter('rival-portrait', state.rival);
  renderFighter('player-portrait', state.player);

  const rivalHand = $('rival-hand');
  rivalHand.innerHTML = '';
  state.rival.hand.forEach(() => {
    const back = document.createElement('div');
    back.className = 'card-back';
    back.textContent = '🌶';
    rivalHand.appendChild(back);
  });
  $('intent').textContent = state.phase === 'over' ? 'The duel is decided.' : rivalIntent(state);

  const playerHand = $('player-hand');
  playerHand.innerHTML = '';
  state.player.hand.forEach((id, i) => {
    const card = cardById(id);
    const playable = state.phase === 'player' && card.cost <= state.player.energy;
    const el = cardElement(card, {
      className: playable ? 'playable' : 'unplayable',
      keyHint: i + 1,
    });
    el.addEventListener('click', () => onPlayCard(i));
    playerHand.appendChild(el);
  });

  const orbs = [];
  for (let i = 0; i < state.player.maxEnergy; i++) {
    orbs.push(i < state.player.energy ? '🔵' : '⚪');
  }
  $('energy-orbs').textContent = orbs.join('');
  $('energy-orbs').title = `Energy ${state.player.energy}/${state.player.maxEnergy}`;
  $('end-turn').disabled = state.phase !== 'player';
  $('end-turn').textContent = state.phase === 'rival' ? 'Nara is playing…' : 'End Turn ⏎';
  $('deck-counts').textContent =
    `🂠 Your deck ${state.player.deck.length} · discard ${state.player.discard.length}` +
    ` — Nara's deck ${state.rival.deck.length}`;
  $('log').innerHTML = state.log.map((line) => `<div>${line}</div>`).join('');
}

export function showPlayedCard(card) {
  const slot = $('played-card');
  slot.innerHTML = '';
  if (card) slot.appendChild(cardElement(card));
}

export function floatText(text, color, anchorId) {
  const anchor = $(anchorId).getBoundingClientRect();
  const el = document.createElement('div');
  el.className = 'floater';
  el.textContent = text;
  el.style.color = color;
  el.style.left = `${anchor.left + anchor.width / 2}px`;
  el.style.top = `${anchor.top + 6}px`;
  $('floaters').appendChild(el);
  setTimeout(() => el.remove(), 1200);
}

export function synergyBanner(suitKey) {
  const suit = SUITS[suitKey];
  const el = document.createElement('div');
  el.className = 'synergy-banner';
  el.textContent = `${suit.icon} ${suit.name.toUpperCase()} SYNERGY!`;
  $('floaters').appendChild(el);
  setTimeout(() => el.remove(), 1250);
}

export function shakePortrait(anchorId) {
  const el = $(anchorId);
  el.classList.remove('hurt');
  void el.offsetWidth; // restart the animation
  el.classList.add('hurt');
}
