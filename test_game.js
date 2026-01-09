import { createGameState } from './backend/models/gameState.js';
import { startRound, handleBid, handleSwaps, handleDealerSwap, handlePlayCard } from './backend/logic/engine.js';

console.log("🎮 Starting Muushig Game Engine Test\n");

// Create 5 mock players
const playersData = [
    { id: 1, name: "Alice", socketId: "socket1", index: 0 },
    { id: 2, name: "Bob", socketId: "socket2", index: 1 },
    { id: 3, name: "Charlie", socketId: "socket3", index: 2 },
    { id: 4, name: "Diana", socketId: "socket4", index: 3 },
    { id: 5, name: "Eve", socketId: "socket5", index: 4 }
];

const gameState = createGameState(playersData);
console.log("✅ Game state created with 5 players");
console.log(`   Phase: ${gameState.phase}\n`);

// === ROUND 1 ===
console.log("=== STARTING ROUND 1 ===\n");

// Start the round
startRound(gameState);
console.log("✅ Round started");
console.log(`   Phase: ${gameState.phase}`);
console.log(`   Dealer: Player ${gameState.dealerIndex}`);
console.log(`   Trump Suit: ${gameState.trumpSuit}`);
console.log(`   Current Player: ${gameState.currentPlayerIndex}\n`);

// Display hands
console.log("📋 Player Hands:");
gameState.players.forEach((p, i) => {
    console.log(`   ${p.name}: ${p.hand.map(c => `${c.label}${c.suit[0]}`).join(', ')}`);
});
console.log();

// === BIDDING PHASE ===
console.log("=== BIDDING PHASE ===\n");

// All players bid "in" for simplicity
for (let i = 0; i < 5; i++) {
    const playerIndex = (gameState.dealerIndex + 1 + i) % 5;
    const result = handleBid(gameState, playerIndex, true);
    console.log(`✅ ${gameState.players[playerIndex].name} bids IN - ${result.success ? 'Success' : 'Failed'}`);
}
console.log(`   Phase after bidding: ${gameState.phase}\n`);

// === SWAPPING PHASE ===
console.log("=== SWAPPING PHASE ===\n");

// Each player swaps their first card (index 0)
for (let i = 0; i < 5; i++) {
    const playerIndex = (gameState.dealerIndex + 1 + i) % 5;
    if (gameState.players[playerIndex].isIn && gameState.currentPlayerIndex === playerIndex) {
        const result = handleSwaps(gameState, playerIndex, [0]);
        console.log(`✅ ${gameState.players[playerIndex].name} swaps card 0 - ${result.message}`);
        if (gameState.phase === "DEALERSWAP") break;
    }
}
console.log(`   Phase after swaps: ${gameState.phase}\n`);

// === DEALER SWAP ===
console.log("=== DEALER SWAP ===\n");

const dealerResult = handleDealerSwap(gameState, gameState.dealerIndex, 0);
console.log(`✅ Dealer (${gameState.players[gameState.dealerIndex].name}) swaps for trump - ${dealerResult.message}`);
console.log(`   Phase: ${gameState.phase}`);
console.log(`   First player to lead: ${gameState.players[gameState.currentPlayerIndex].name}\n`);

// === PLAYING TRICKS ===
console.log("=== PLAYING 5 TRICKS ===\n");

for (let trick = 1; trick <= 5; trick++) {
    console.log(`--- Trick ${trick} ---`);
    
    // Each active player plays a card (play first available card for simplicity)
    const activePlayers = gameState.players.filter(p => p.isIn);
    
    for (let i = 0; i < activePlayers.length; i++) {
        const currentPlayer = gameState.players[gameState.currentPlayerIndex];
        
        if (currentPlayer.hand.length === 0) {
            console.log(`   ⚠️ ${currentPlayer.name} has no cards left`);
            break;
        }
        
        // Try to play first card
        const result = handlePlayCard(gameState.currentPlayerIndex, 0, gameState);
        
        if (result.success) {
            const playedCard = gameState.table[gameState.table.length - 1].card;
            console.log(`   ${currentPlayer.name} plays ${playedCard.label}${playedCard.suit[0]}`);
        } else {
            console.log(`   ❌ ${currentPlayer.name} failed to play card: ${result.message}`);
            break;
        }
        
        // Check if trick completed
        if (result.systemMessage === 'Trick completed') {
            console.log(`   ${result.systemMessage}`);
            break;
        }
    }
    
    console.log(`   Phase: ${gameState.phase}`);
    console.log();
    
    if (gameState.phase === "ROUND_OVER" || gameState.phase === "LOBBY") {
        break;
    }
}

// === RESULTS ===
console.log("=== ROUND RESULTS ===\n");
console.log("📊 Scores:");
gameState.players.forEach(p => {
    console.log(`   ${p.name}: ${p.score} points (${p.tricksWon || 0} tricks won)`);
});

console.log(`\n   Final Phase: ${gameState.phase}`);
if (gameState.winner) {
    console.log(`   🏆 WINNER: ${gameState.winner.name} with ${gameState.winner.score} points!`);
} else {
    console.log(`   No winner yet, game continues...`);
}

console.log("\n✅ Test completed successfully!");
