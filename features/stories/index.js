import { kepler, keplerEvents } from './kepler.js';
import { tinker, vespera, lumen } from './veyra.js';

// Marker-id keyed decks are consumed by the shell and kept as plain data so
// progress can be saved as a card index without serializing story logic.
export const decks = Object.freeze({
  kepler,
  tinker,
  vespera,
  lumen,
  ...keplerEvents,
});

export function deckFor(markerId) {
  return decks[markerId] || null;
}

export function cardAt(markerId, index = 0) {
  const deck = deckFor(markerId);
  if (!deck || !deck.length) return null;
  const safeIndex = Math.max(0, Math.min(deck.length - 1, Math.trunc(Number(index) || 0)));
  return deck[safeIndex];
}
