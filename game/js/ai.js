// ai.js — the Keeper, an opponent whose habits you can read and punish.
// Ahead on life it hoards its best cards; behind, it lunges with them.
// Its mood is shown on the table, so every pick is a tell.
import { suitBeats } from './state.js';

export function keeperMood(duel) {
  const lead = duel.keeper.life - duel.player.life;
  if (lead >= 5) return 'hoarding';
  if (lead <= -5) return 'lunging';
  return 'watching';
}

export const MOOD_TEXT = {
  hoarding: 'The Keeper is hoarding its best cards…',
  watching: 'The Keeper watches your hand…',
  lunging: 'The Keeper lunges — expect its strongest card!',
};

function cardStrength(card) {
  if (card.kind === 'wild') return card.value * 2 + 3;
  if (card.kind === 'shield') return card.value + 4;
  return card.value;
}

// Pick the Keeper's card for this round and remove it from its hand.
// `lastPlayerSuit` is the suit you played last round: a watching Keeper
// tries to answer it, which you can bait by switching suits.
export function keeperPick(duel, lastPlayerSuit) {
  const hand = duel.keeper.hand;
  const mood = keeperMood(duel);
  const sorted = hand.slice().sort((a, b) => cardStrength(a) - cardStrength(b));
  let pick;
  if (mood === 'hoarding') {
    pick = sorted[0]; // spend the weakest, save the rest
  } else if (mood === 'lunging') {
    pick = sorted[sorted.length - 1]; // everything on this round
  } else {
    const answer = sorted.find(
      (c) => c.kind === 'plain' && lastPlayerSuit && suitBeats(c.suit, lastPlayerSuit),
    );
    pick = answer || sorted[Math.floor(sorted.length / 2)];
  }
  hand.splice(hand.indexOf(pick), 1);
  return pick;
}
