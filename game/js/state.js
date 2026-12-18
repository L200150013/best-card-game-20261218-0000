// state.js — the duel's state and the one rule that resolves a round.
import { SUITS, buildDeck, seededRandom, shuffle } from './deck.js';

export const START_LIFE = 20;
export const HAND_SIZE = 3;

function makeSide(random) {
  return {
    life: START_LIFE,
    deck: shuffle(buildDeck(), random),
    hand: [],
    discard: [],
  };
}

export function createDuel(seed) {
  const random = seededRandom(seed);
  const duel = {
    random,
    round: 1,
    player: makeSide(random),
    keeper: makeSide(random),
    arena: null,        // { playerCard, keeperCard, result } while shown
    keeperHistory: [],  // every card the Keeper has revealed, oldest first
    phase: 'title',     // title | pick | reveal | over
    winner: null,       // 'player' | 'keeper'
    message: '',
  };
  refillHand(duel, duel.player);
  refillHand(duel, duel.keeper);
  return duel;
}

export function refillHand(duel, side) {
  while (side.hand.length < HAND_SIZE) {
    if (side.deck.length === 0) {
      side.deck = shuffle(side.discard, duel.random);
      side.discard = [];
    }
    side.hand.push(side.deck.pop());
  }
}

// Does suit A beat suit B in the fire>leaf>stone>water>fire cycle?
export function suitBeats(a, b) {
  return SUITS[a] && SUITS[a].beats === b;
}

// Effective value of one card against the other.
// Winning the suit doubles the value. A Wild Ember copies the opposing
// suit and burns hotter, so it always counts as winning the suit.
// A Shield cancels the opposing card's doubling.
export function effectiveValue(card, opposing) {
  let doubled = false;
  if (card.kind === 'wild') doubled = true;
  else if (opposing.kind !== 'wild' && suitBeats(card.suit, opposing.suit)) doubled = true;
  if (opposing.kind === 'shield') doubled = false;
  return { value: doubled ? card.value * 2 : card.value, doubled };
}

// Resolve one round: both cards are already out of their hands.
// The lower effective value's owner loses life equal to the difference.
export function resolveRound(duel, playerCard, keeperCard) {
  const p = effectiveValue(playerCard, keeperCard);
  const k = effectiveValue(keeperCard, playerCard);
  const diff = p.value - k.value;
  if (diff > 0) duel.keeper.life = Math.max(0, duel.keeper.life - diff);
  if (diff < 0) duel.player.life = Math.max(0, duel.player.life + diff);
  duel.keeperHistory.push(keeperCard);
  duel.player.discard.push(playerCard);
  duel.keeper.discard.push(keeperCard);
  const result = {
    playerCard, keeperCard,
    playerEff: p, keeperEff: k,
    diff,
    damage: Math.abs(diff),
    hurt: diff > 0 ? 'keeper' : diff < 0 ? 'player' : null,
  };
  duel.arena = result;
  if (duel.keeper.life <= 0) { duel.winner = 'player'; duel.phase = 'over'; }
  else if (duel.player.life <= 0) { duel.winner = 'keeper'; duel.phase = 'over'; }
  return result;
}

export function advanceRound(duel) {
  duel.arena = null;
  duel.round += 1;
  refillHand(duel, duel.player);
  refillHand(duel, duel.keeper);
  duel.phase = 'pick';
}
