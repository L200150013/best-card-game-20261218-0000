// render.js — everything the player sees: cards, life totals, the suit
// cycle legend, the Keeper's revealed history and the end screens.
import { SUITS, SUIT_CYCLE, SUIT_ICON, cardLabel } from './deck.js';
import { START_LIFE } from './state.js';
import { keeperMood, MOOD_TEXT } from './ai.js';

export function suitIcon(suit, cls = '') {
  const color = suit === 'wild' ? '#e2483d' : suit === 'shield' ? '#65502f' : SUITS[suit].color;
  const fill = suit === 'stone' || suit === 'shield' ? 'none' : color;
  const stroke = suit === 'stone' || suit === 'shield' || suit === 'leaf' ? color : 'none';
  return `<svg class="suit-icon ${cls}" viewBox="0 0 100 100" aria-hidden="true">`
    + `<path d="${SUIT_ICON[suit]}" fill="${fill}" stroke="${stroke}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
}

// One face-up card. Big value, big suit shape, suit colour band: readable
// at thumbnail size by number, shape and colour at once.
export function cardElement(card, opts = {}) {
  const el = document.createElement('div');
  const suitKey = card.kind === 'plain' ? card.suit : card.kind;
  const band = card.kind === 'wild' ? '#e2483d'
    : card.kind === 'shield' ? '#65502f' : SUITS[card.suit].color;
  el.className = 'card' + (opts.small ? ' card-small' : '') + (opts.playable ? ' playable' : '');
  el.style.setProperty('--band', band);
  el.title = cardLabel(card);
  const tag = card.kind === 'wild' ? 'WILD ×2'
    : card.kind === 'shield' ? 'SHIELD' : SUITS[card.suit].name.toUpperCase();
  el.innerHTML = `
    <div class="card-corner">${card.value}</div>
    <div class="card-art">${suitIcon(suitKey)}</div>
    <div class="card-value">${card.value}</div>
    <div class="card-tag">${tag}</div>`;
  if (opts.eff) {
    const badge = document.createElement('div');
    badge.className = 'eff-badge' + (opts.eff.doubled ? ' doubled' : '');
    badge.textContent = opts.eff.doubled ? `×2 = ${opts.eff.value}` : `${opts.eff.value}`;
    el.appendChild(badge);
  }
  return el;
}

export function cardBackElement() {
  const el = document.createElement('div');
  el.className = 'card card-back';
  el.innerHTML = `<div class="back-ember">${suitIcon('fire')}</div>`;
  return el;
}

// The cycle legend that never leaves the table: fire>leaf>stone>water>fire.
export function cycleLegendElement() {
  const el = document.createElement('div');
  el.className = 'cycle-legend';
  el.innerHTML = SUIT_CYCLE.map(
    (suit) => `<span class="cycle-step" style="--band:${SUITS[suit].color}">${suitIcon(suit)}<b>${SUITS[suit].name}</b></span>`,
  ).join('<span class="cycle-arrow">›</span>') + '<span class="cycle-arrow">›</span>'
    + `<span class="cycle-step" style="--band:${SUITS.fire.color}">${suitIcon('fire')}</span>`
    + '<span class="cycle-note">winning suit ×2</span>';
  return el;
}

function lifeBlock(label, life, side) {
  const pct = Math.max(0, Math.min(100, (life / START_LIFE) * 100));
  return `<div class="life-block life-${side}">
      <div class="life-label">${label}</div>
      <div class="life-number">${life}</div>
      <div class="life-bar"><div class="life-fill" style="width:${pct}%"></div></div>
    </div>`;
}

export function renderHud(duel, els) {
  els.keeperHud.innerHTML = lifeBlock('KEEPER', duel.keeper.life, 'keeper');
  els.playerHud.innerHTML = lifeBlock('YOU', duel.player.life, 'player');
  els.roundLabel.textContent = `Round ${duel.round}`;
  els.moodLabel.textContent = duel.phase === 'pick' ? MOOD_TEXT[keeperMood(duel)] : duel.message;
  const recent = duel.keeperHistory.slice(-6);
  els.history.innerHTML = '<span class="history-label">Keeper played:</span>'
    + (recent.length
      ? recent.map((c) => {
          const key = c.kind === 'plain' ? c.suit : c.kind;
          const band = c.kind === 'plain' ? SUITS[c.suit].color : '#65502f';
          return `<span class="history-chip" style="--band:${band}">${suitIcon(key)}${c.value}</span>`;
        }).join('')
      : '<span class="history-none">nothing yet</span>');
}

export function renderHands(duel, els, onPick) {
  els.keeperHand.innerHTML = '';
  duel.keeper.hand.forEach(() => els.keeperHand.appendChild(cardBackElement()));
  els.playerHand.innerHTML = '';
  duel.player.hand.forEach((card, i) => {
    const el = cardElement(card, { playable: duel.phase === 'pick' });
    el.dataset.index = i;
    if (duel.phase === 'pick') {
      el.addEventListener('click', () => onPick(i));
      const key = document.createElement('div');
      key.className = 'key-hint';
      key.textContent = i + 1;
      el.appendChild(key);
    }
    els.playerHand.appendChild(el);
  });
}

export function renderArena(duel, els) {
  els.arena.innerHTML = '';
  if (!duel.arena) {
    els.arena.innerHTML = '<div class="arena-empty">Pick a card to duel</div>';
    return null;
  }
  const { playerCard, keeperCard, playerEff, keeperEff } = duel.arena;
  const keeperEl = cardElement(keeperCard, { eff: keeperEff });
  const vs = document.createElement('div');
  vs.className = 'arena-vs';
  vs.textContent = 'VS';
  const playerEl = cardElement(playerCard, { eff: playerEff });
  els.arena.append(keeperEl, vs, playerEl);
  return { keeperEl, playerEl, vs };
}
