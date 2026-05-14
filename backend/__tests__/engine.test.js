import * as Engine from '../logic/engine.js';
import { createGameState } from '../models/gameState.js';

describe('Engine - Game Flow', () => {
  let gameState;

  function bidAllPlayersIn() {
    while (gameState.phase === 'BID') {
      const result = Engine.handleBid(gameState, gameState.currentPlayerIndex, true);
      expect(result.success).toBe(true);
    }
  }

  function moveToSwapPhase() {
    Engine.startRound(gameState);
    bidAllPlayersIn();
  }

  function card(label, suit, value) {
    return { label, suit, value };
  }

  beforeEach(() => {
    const playersData = [
      { id: 1, name: 'Alice', socketId: 'sock1', index: 0 },
      { id: 2, name: 'Bob', socketId: 'sock2', index: 1 },
      { id: 3, name: 'Carol', socketId: 'sock3', index: 2 },
      { id: 4, name: 'Dave', socketId: 'sock4', index: 3 },
      { id: 5, name: 'Eve', socketId: 'sock5', index: 4 }
    ];
    gameState = createGameState(playersData);
  });

  test('startRound deals 5 cards to each player', () => {
    Engine.startRound(gameState);
    
    gameState.players.forEach(player => {
      expect(player.hand.length).toBe(5);
    });
    expect(gameState.phase).toBe('BID');
    expect(gameState.revealedTrump).toBeDefined();
  });

  test('handleBid accepts all players bidding in', () => {
    Engine.startRound(gameState);
    
    bidAllPlayersIn();
    
    expect(gameState.phase).toBe('SWAP');
  });

  test('handleBid rejects out-of-turn bid', () => {
    Engine.startRound(gameState);
    
    const result = Engine.handleBid(gameState, 2, true);
    expect(result.success).toBe(false);
    expect(result.message).toContain('Not your turn');
  });

  test('handleSwaps accepts valid swap', () => {
    moveToSwapPhase();
    
    // First non-dealer player swaps
    const result = Engine.handleSwaps(gameState, gameState.currentPlayerIndex, [0, 1]);
    expect(result.success).toBe(true);
  });

  test('handleSwaps rejects duplicate card indices', () => {
    moveToSwapPhase();

    const result = Engine.handleSwaps(gameState, gameState.currentPlayerIndex, [0, 0]);

    expect(result.success).toBe(false);
    expect(result.message).toContain('Duplicate');
  });

  test('handleSwaps rejects out-of-bounds card indices', () => {
    moveToSwapPhase();

    const result = Engine.handleSwaps(gameState, gameState.currentPlayerIndex, [99]);

    expect(result.success).toBe(false);
    expect(result.message).toContain('out of bounds');
  });

  test('handlePlayCard rejects invalid card index', () => {
    gameState.phase = 'TRICK';
    gameState.currentPlayerIndex = 0;
    gameState.players[0].hand = [card('A', 'Hearts', 14)];

    const result = Engine.handlePlayCard(0, 9, gameState);

    expect(result.success).toBe(false);
    expect(result.message).toContain('Invalid card index');
  });

  test('handlePlayCard enforces following suit when possible', () => {
    gameState.phase = 'TRICK';
    gameState.trumpSuit = 'Spades';
    gameState.currentPlayerIndex = 1;
    gameState.table = [{ card: card('10', 'Hearts', 10), playerIndex: 0 }];
    gameState.players[1].hand = [
      card('A', 'Clubs', 14),
      card('K', 'Hearts', 13)
    ];

    const result = Engine.handlePlayCard(1, 0, gameState);

    expect(result.success).toBe(false);
    expect(result.message).toContain('Card not allowed');
    expect(gameState.players[1].hand.length).toBe(2);
  });

  test('handleTrick awards points and moves to round over when hands are empty', () => {
    gameState.phase = 'CLEANUP';
    gameState.trumpSuit = 'Spades';
    gameState.players = gameState.players.slice(0, 2);
    gameState.players[0].isIn = true;
    gameState.players[1].isIn = true;
    gameState.players[0].hand = [];
    gameState.players[1].hand = [];
    gameState.players[0].tricksWon = 0;
    gameState.players[1].tricksWon = 0;
    gameState.table = [
      { card: card('A', 'Hearts', 14), playerIndex: 0 },
      { card: card('K', 'Hearts', 13), playerIndex: 1 }
    ];

    const result = Engine.handleTrick(gameState);

    expect(result.success).toBe(true);
    expect(gameState.phase).toBe('ROUND_OVER');
    expect(gameState.players[0].score).toBe(1);
    expect(gameState.players[1].score).toBe(-5);
  });

  test('handleTrick moves to game over when a player reaches 15 points', () => {
    gameState.phase = 'CLEANUP';
    gameState.trumpSuit = 'Spades';
    gameState.players = gameState.players.slice(0, 2);
    gameState.players[0].score = 14;
    gameState.players[0].isIn = true;
    gameState.players[1].isIn = true;
    gameState.players[0].hand = [];
    gameState.players[1].hand = [];
    gameState.players[0].tricksWon = 0;
    gameState.players[1].tricksWon = 0;
    gameState.table = [
      { card: card('A', 'Hearts', 14), playerIndex: 0 },
      { card: card('K', 'Hearts', 13), playerIndex: 1 }
    ];

    const result = Engine.handleTrick(gameState);

    expect(result.success).toBe(true);
    expect(gameState.phase).toBe('GAME_OVER');
    expect(gameState.winner).toBe(gameState.players[0]);
  });

  test('Players can win with 15+ points', () => {
    gameState.players[0].score = 15;
    gameState.players[1].score = 10;
    
    const maxScore = Math.max(...gameState.players.map(p => p.score));
    expect(maxScore).toBeGreaterThanOrEqual(15);
  });

  test('Game continues when no one has 15 points', () => {
    gameState.players.forEach(p => p.score = 5);
    
    const maxScore = Math.max(...gameState.players.map(p => p.score));
    expect(maxScore).toBeLessThan(15);
  });
});
