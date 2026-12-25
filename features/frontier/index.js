import { planetDecks } from './planets.js';
import { eventDecks } from './events.js';

export const decks = {
  ...planetDecks,
  ...eventDecks,
};
