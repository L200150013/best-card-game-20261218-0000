// main.js — wires the duel together: title, pick a card, the Keeper
// answers, the arena flips, life moves, somebody's ember goes out.
import { createDuel, resolveRound, advanceRound } from './state.js';
import { keeperPick } from './ai.js';
import { cardElement, cycleLegendElement, renderHud, renderHands, renderArena } from './render.js';
import { slideIn, flipIn, snapPop, shake, floatDamage, wait } from './anim.js';

const els = {
  keeperHud: document.getElementById('keeper-hud'),
  playerHud: document.getElementById('player-hud'),
  keeperHand: document.getElementById('keeper-hand'),
  playerHand: document.getElementById('player-hand'),
  arena: document.getElementById('arena'),
  roundLabel: document.getElementById('round-label'),
  moodLabel: document.getElementById('mood-label'),
  history: document.getElementById('history'),
  legend: document.getElementById('legend'),
  titleScreen: document.getElementById('title-screen'),
  endScreen: document.getElementById('end-screen'),
  endWord: document.getElementById('end-word'),
  endDetail: document.getElementById('end-detail'),
  heroCard: document.getElementById('hero-card'),
};
els.legend.appendChild(cycleLegendElement());
els.heroCard.appendChild(cardElement({ kind: 'wild', suit: 'fire', value: 6 }));

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || Math.floor(Math.random() * 1e9);
let duel = createDuel(seed);
let lastPlayerSuit = null;
let busy = false;

function refresh() {
  renderHud(duel, els);
  renderHands(duel, els, playCard);
  return renderArena(duel, els);
}

function startDuel() {
  duel = createDuel(seed + duel.round * 7919 + duel.keeperHistory.length);
  duel.phase = 'pick';
  lastPlayerSuit = null;
  els.titleScreen.classList.add('hidden');
  els.endScreen.classList.add('hidden');
  refresh();
  [...els.playerHand.children].forEach((el, i) => slideIn(el, 90, i * 110));
  [...els.keeperHand.children].forEach((el, i) => slideIn(el, -90, i * 110));
}

async function playCard(index) {
  if (busy || duel.phase !== 'pick') return;
  busy = true;
  const playerCard = duel.player.hand.splice(index, 1)[0];
  const keeperCard = keeperPick(duel, lastPlayerSuit);
  lastPlayerSuit = playerCard.kind === 'plain' ? playerCard.suit : lastPlayerSuit;
  duel.phase = 'reveal';
  const result = resolveRound(duel, playerCard, keeperCard);
  duel.message = result.hurt === 'keeper'
    ? `You win the clash — Keeper loses ${result.damage} life!`
    : result.hurt === 'player'
      ? `The Keeper wins the clash — you lose ${result.damage} life!`
      : 'Dead even — nobody burns.';
  const arena = refresh();
  if (arena) {
    slideIn(arena.playerEl, 120);
    flipIn(arena.keeperEl, 260);
    snapPop(arena.vs, 520);
    if (result.hurt) {
      const host = result.hurt === 'keeper' ? els.keeperHud : els.playerHud;
      setTimeout(() => { shake(host); floatDamage(host, `-${result.damage}`); }, 620);
    }
  }
  await wait(1750);
  busy = false;
  if (duel.phase === 'over') return showEnd();
  advanceRound(duel);
  refresh();
  [...els.playerHand.children].forEach((el, i) => slideIn(el, 70, i * 90));
}

function showEnd() {
  const won = duel.winner === 'player';
  els.endWord.textContent = won ? 'VICTORY' : 'DEFEAT';
  els.endWord.className = won ? 'end-word won' : 'end-word lost';
  els.endDetail.textContent = won
    ? `The Keeper's ember is out in ${duel.round} rounds. Your life: ${duel.player.life}.`
    : `Your ember went out in ${duel.round} rounds. Keeper life left: ${duel.keeper.life}.`;
  els.titleScreen.classList.add('hidden');
  els.endScreen.classList.remove('hidden');
  refresh();
}

document.getElementById('play-button').addEventListener('click', startDuel);
document.getElementById('again-button').addEventListener('click', startDuel);
document.addEventListener('keydown', (event) => {
  if (event.key >= '1' && event.key <= '3') playCard(Number(event.key) - 1);
  if (event.key === 'Enter' && duel.phase !== 'pick' && duel.phase !== 'reveal') startDuel();
});

// Deterministic staged states so screenshots show the real game mid-duel.
function stageShot(name) {
  const plain = (suit, value) => ({ id: value * 10 + suit.length, kind: 'plain', suit, value });
  duel = createDuel(20261218);
  duel.phase = 'pick';
  duel.round = 6;
  duel.player.life = 14;
  duel.keeper.life = 9;
  duel.player.hand = [plain('fire', 8), plain('water', 6), { id: 99, kind: 'wild', suit: 'fire', value: 5 }];
  duel.keeper.hand = [plain('leaf', 7), plain('stone', 4), plain('water', 9)];
  duel.keeperHistory = [plain('stone', 6), plain('water', 3), plain('leaf', 8), plain('fire', 4)];
  if (name === 'cover') {
    duel.phase = 'reveal';
    duel.keeper.life = 18; // the clash below burns 9 of it, leaving 9 vs 14
    resolveRound(duel, plain('fire', 8), plain('leaf', 7));
    duel.phase = 'reveal';
    duel.player.hand = [plain('water', 6), { id: 98, kind: 'wild', suit: 'fire', value: 5 }, plain('stone', 9)];
    duel.keeper.hand = [plain('stone', 4), plain('water', 9), plain('fire', 3)];
    duel.message = 'Fire beats Leaf — ×2! Keeper loses 9 life!';
  }
  if (name === 'flip') {
    duel.phase = 'reveal';
    duel.round = 4;
    duel.player.life = 16;
    duel.keeper.life = 17; // Water 7 doubles to 14, burning 5 off the Keeper
    resolveRound(duel, plain('water', 7), plain('fire', 9));
    duel.phase = 'reveal';
    duel.player.hand = [plain('leaf', 8), { id: 97, kind: 'shield', suit: 'stone', value: 5 }, plain('fire', 4)];
    duel.keeper.hand = [plain('leaf', 6), plain('stone', 8), plain('water', 5)];
    duel.message = 'Water douses Fire — ×2! Keeper loses 5 life!';
  }
  if (name === 'win' || name === 'lose') {
    duel.phase = 'over';
    duel.winner = name === 'win' ? 'player' : 'keeper';
    duel.keeper.life = name === 'win' ? 0 : 6;
    duel.player.life = name === 'win' ? 11 : 0;
    resolveRound(duel, plain('fire', 9), plain('leaf', 5));
    duel.phase = 'over';
    duel.winner = name === 'win' ? 'player' : 'keeper';
    duel.keeper.life = name === 'win' ? 0 : 6;
    duel.player.life = name === 'win' ? 11 : 0;
    refresh();
    showEnd();
    return;
  }
  els.titleScreen.classList.add('hidden');
  refresh();
}

const shot = params.get('shot');
if (shot === 'title') { duel.phase = 'title'; refresh(); }
else if (shot) stageShot(shot);
else refresh();
