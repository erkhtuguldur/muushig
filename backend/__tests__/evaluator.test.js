import { getWinningCard } from '../backend/logic/evaluator.js';

describe('Evaluator - getWinningCard', () => {
  test('Highest trump card wins', () => {
    const table = [
      { card: { value: 10, suit: 'Hearts' }, playerIndex: 0 },
      { card: { value: 14, suit: 'Spades' }, playerIndex: 1 }, // Trump Ace
      { card: { value: 12, suit: 'Spades' }, playerIndex: 2 }  // Trump Queen
    ];
    const result = getWinningCard(table, 'Spades', 'Hearts');
    expect(result.playerIndex).toBe(1);
  });

  test('Lead suit wins when no trump played', () => {
    const table = [
      { card: { value: 10, suit: 'Hearts' }, playerIndex: 0 },
      { card: { value: 14, suit: 'Clubs' }, playerIndex: 1 },  // Off-suit
      { card: { value: 13, suit: 'Hearts' }, playerIndex: 2 }  // Higher lead suit
    ];
    const result = getWinningCard(table, 'Spades', 'Hearts');
    expect(result.playerIndex).toBe(2);
  });

  test('Trump beats lead suit', () => {
    const table = [
      { card: { value: 14, suit: 'Hearts' }, playerIndex: 0 }, // Lead Ace
      { card: { value: 7, suit: 'Spades' }, playerIndex: 1 },  // Low trump
      { card: { value: 10, suit: 'Hearts' }, playerIndex: 2 }
    ];
    const result = getWinningCard(table, 'Spades', 'Hearts');
    expect(result.playerIndex).toBe(1);
  });

  test('Off-suit cards never win', () => {
    const table = [
      { card: { value: 8, suit: 'Hearts' }, playerIndex: 0 },  // Lead
      { card: { value: 14, suit: 'Clubs' }, playerIndex: 1 },  // Ace off-suit
      { card: { value: 9, suit: 'Hearts' }, playerIndex: 2 }   // Higher lead
    ];
    const result = getWinningCard(table, 'Spades', 'Hearts');
    expect(result.playerIndex).toBe(2);
  });

  test('First player wins with equal cards', () => {
    const table = [
      { card: { value: 10, suit: 'Hearts' }, playerIndex: 0 },
      { card: { value: 10, suit: 'Hearts' }, playerIndex: 1 },
      { card: { value: 9, suit: 'Hearts' }, playerIndex: 2 }
    ];
    const result = getWinningCard(table, 'Spades', 'Hearts');
    expect(result.playerIndex).toBe(0);
  });
});
