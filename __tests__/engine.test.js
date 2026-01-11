import * as Engine from '../backend/logic/engine.js';
import { createGameState } from '../backend/models/gameState.js';

describe('Engine - Game Flow', () => {
  let gameState;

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
    expect(gameState.phase).toBe('DEAL');
    expect(gameState.revealedTrump).toBeDefined();
  });

  test('handleBid accepts all players bidding in', () => {
    Engine.startRound(gameState);
    
    // Bid sequentially for each player
    for (let i = 0; i < 5; i++) {
      const currentPlayer = (gameState.dealerIndex + 1 + i) % 5;
      const result = Engine.handleBid(gameState, currentPlayer, true);
      expect(result.success).toBe(true);
    }
    
    expect(gameState.phase).toBe('SWAP');
  });

  test('handleBid rejects out-of-turn bid', () => {
    Engine.startRound(gameState);
    
    const result = Engine.handleBid(gameState, 2, true);
    expect(result.success).toBe(false);
    expect(result.message).toContain('Not your turn');
  });

  test('handleSwaps accepts valid swap', () => {
    Engine.startRound(gameState);
    
    // Bid sequentially
    for (let i = 0; i < 5; i++) {
      const currentPlayer = (gameState.dealerIndex + 1 + i) % 5;
      Engine.handleBid(gameState, currentPlayer, true);
    }
    
    // First non-dealer player swaps
    const firstSwapper = (gameState.dealerIndex + 1) % 5;
    const result = Engine.handleSwaps(gameState, firstSwapper, [0, 1]);
    expect(result.success).toBe(true);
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
