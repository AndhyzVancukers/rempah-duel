// Rempah Duel controller: wires clicks and keys to the rules, runs
// Nara's turn with a readable pace, and shows title / win / loss screens.
// A URL hash (#table, #win, #loss) jumps to a staged scene so the game's
// own screenshots can be taken of real renders.

import { cardById } from './cards.js';
import { newGame, startMatch, playCard, beginTurn } from './state.js';
import { rivalPick } from './ai.js';
import { render, showPlayedCard, floatText, synergyBanner, shakePortrait } from './render.js';
import { playSound, setMuted, isMuted } from './sound.js';

let state = newGame();
let busy = false;
const $ = (id) => document.getElementById(id);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function anchorFor(name) {
  return name === state.player.name ? 'player-portrait' : 'rival-portrait';
}

function animateEvents(events) {
  for (const ev of events || []) {
    if (ev.type === 'play') { showPlayedCard(ev.card); playSound('play'); }
    else if (ev.type === 'synergy') { synergyBanner(ev.suit); playSound('synergy'); }
    else if (ev.type === 'damage') {
      floatText(`-${ev.lost} ❤`, '#ff6b6b', anchorFor(ev.target));
      shakePortrait(anchorFor(ev.target)); playSound('damage');
    } else if (ev.type === 'shield') { floatText(`+${ev.amount} 🛡`, '#9fd8ff', anchorFor(ev.target)); playSound('shield'); }
    else if (ev.type === 'heal') { floatText(`+${ev.amount} ✚`, '#8be28b', anchorFor(ev.target)); playSound('heal'); }
    else if (ev.type === 'poison' || ev.type === 'poison-tick') {
      floatText(`☠ ${ev.amount}`, '#d3b8ff', anchorFor(ev.target)); playSound('poison');
    } else if (ev.type === 'draw') playSound('draw');
  }
}

function refresh() { render(state, onPlayCard); }

async function onPlayCard(index) {
  if (busy || state.phase !== 'player') return;
  const events = playCard(state, state.player, state.rival, index);
  if (!events) return;
  animateEvents(events);
  refresh();
  if (state.phase === 'over') await showEnd();
}

async function endTurn() {
  if (busy || state.phase !== 'player') return;
  busy = true;
  state.phase = 'rival';
  playSound('turn');
  refresh();
  await wait(650);
  animateEvents(beginTurn(state, state.rival));
  refresh();
  if (state.phase === 'over') { busy = false; return showEnd(); }
  // Nara plays one card at a time so her plan is easy to follow.
  for (let guard = 0; guard < 12; guard++) {
    const pick = rivalPick(state);
    if (pick < 0 || state.phase === 'over') break;
    await wait(780);
    animateEvents(playCard(state, state.rival, state.player, pick));
    refresh();
  }
  if (state.phase === 'over') { busy = false; return showEnd(); }
  await wait(550);
  state.round++;
  state.phase = 'player';
  showPlayedCard(null);
  animateEvents(beginTurn(state, state.player));
  playSound('turn');
  busy = false;
  refresh();
  if (state.phase === 'over') await showEnd();
}

async function showEnd() {
  await wait(900);
  const won = state.winner === 'player';
  $('end-icon').textContent = won ? '🏆' : '🌧';
  $('end-title').textContent = won ? 'Victory!' : 'Defeat';
  $('end-text').textContent = won
    ? 'Nara bows over her empty spice basket. The floating market cheers your name!'
    : 'Nara fans the last chili smoke away and grins. The market will remember this duel…';
  $('end-stats').innerHTML = `
    <div class="stat"><b>${state.round}</b>rounds</div>
    <div class="stat"><b>${state.stats.cardsPlayed}</b>cards played</div>
    <div class="stat"><b>${state.stats.damageDealt}</b>damage dealt</div>
    <div class="stat"><b>${state.stats.biggestHit}</b>biggest hit</div>
    <div class="stat"><b>${state.player.hp}</b>your HP left</div>`;
  $('end-screen').classList.remove('hidden');
  playSound(won ? 'win' : 'lose');
}

function freshMatch() {
  state = newGame();
  busy = false;
  showPlayedCard(null);
  $('end-screen').classList.add('hidden');
  $('title-screen').classList.add('hidden');
  startMatch(state);
  refresh();
}

// Staged scenes for screenshots: a seeded mid-duel table, then endings.
function stagedScene(kind) {
  let seed = 20261218;
  const rng = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  state = newGame(rng);
  $('title-screen').classList.add('hidden');
  startMatch(state);
  state.round = 4;
  state.player.hp = 24; state.player.shield = 6; state.player.energy = 4; state.player.maxEnergy = 6;
  state.player.hand = ['rawit-rush', 'golden-guard', 'sour-needle', 'lemongrass-tea', 'ember-feast', 'jamu-tonic'];
  state.rival.hp = 19; state.rival.shield = 4; state.rival.poison = 3;
  state.rival.hand = ['lava-ladle', 'turmeric-wall', 'tamarind-hex', 'market-breeze', 'sambal-spark'];
  state.log = [
    'Nara played Turmeric Wall.',
    'You played Ember Feast — chili synergy!',
    'Nara takes 3 poison damage.',
    'Round 4: energy rises to 6.',
  ];
  showPlayedCard(cardById('ember-feast'));
  if (kind === 'win' || kind === 'loss') {
    state.phase = 'over';
    state.winner = kind === 'win' ? 'player' : 'rival';
    if (kind === 'win') { state.rival.hp = 0; state.player.hp = 14; }
    else { state.player.hp = 0; state.rival.hp = 9; }
    state.stats = { cardsPlayed: 17, damageDealt: 34, biggestHit: 11 };
    showEnd();
  }
  refresh();
}

$('start-btn').addEventListener('click', freshMatch);
$('again-btn').addEventListener('click', freshMatch);
$('end-turn').addEventListener('click', endTurn);
$('mute-btn').addEventListener('click', () => {
  setMuted(!isMuted());
  $('mute-btn').textContent = isMuted() ? '🔇' : '🔊';
});
document.addEventListener('keydown', (e) => {
  if (e.key >= '1' && e.key <= '7') onPlayCard(Number(e.key) - 1);
  else if (e.key === 'Enter' || e.key === ' ') {
    if (!$('title-screen').classList.contains('hidden')) freshMatch();
    else if (!$('end-screen').classList.contains('hidden')) freshMatch();
    else endTurn();
  } else if (e.key.toLowerCase() === 'm') $('mute-btn').click();
  else if (e.key.toLowerCase() === 'r' && state.phase === 'over') freshMatch();
});

const scene = location.hash.replace('#', '');
if (scene === 'table' || scene === 'win' || scene === 'loss') stagedScene(scene);
else refresh();
