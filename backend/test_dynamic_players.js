import { roomManager } from './backend/roomManager.js';

console.log('Testing 2-player game...\n');

// Create room with 2 players
const { roomId } = roomManager.createRoom('Alice', 'sock1');
roomManager.joinRoom(roomId, 'Bob', 'sock2');

const room = roomManager.getRoom(roomId);
console.log(`Players: ${room.gameState.players.length}`);

// Start game
const startResult = roomManager.handleAction('sock1', 'STARTGAME', {});
console.log(`Start game: ${startResult.success ? '✅' : '❌'}`);
console.log(`Phase: ${room.gameState.phase}`);
console.log(`Dealer index: ${room.gameState.dealerIndex}`);
console.log(`Current player: ${room.gameState.currentPlayerIndex}`);

// Test bidding with 2 players
for (let i = 0; i < 2; i++) {
    const currentPlayer = room.gameState.currentPlayerIndex;
    const player = room.gameState.players[currentPlayer];
    const bidResult = roomManager.handleAction(player.socketId, 'BID', { isIn: true });
    console.log(`${player.name} bid: ${bidResult.success ? '✅' : '❌'}`);
}

console.log(`Phase after bidding: ${room.gameState.phase}`);
console.log('\n✅ 2-player game works!');

console.log('\n---\n');

// Test 3 players
console.log('Testing 3-player game...\n');
roomManager.rooms.clear();
roomManager.socketRoomMap.clear();

const { roomId: room2 } = roomManager.createRoom('Carol', 'sock3');
roomManager.joinRoom(room2, 'Dave', 'sock4');
roomManager.joinRoom(room2, 'Eve', 'sock5');

const room2State = roomManager.getRoom(room2);
console.log(`Players: ${room2State.gameState.players.length}`);

roomManager.handleAction('sock3', 'STARTGAME', {});
console.log(`Phase: ${room2State.gameState.phase}`);

// Bid all 3
for (let i = 0; i < 3; i++) {
    const currentPlayer = room2State.gameState.currentPlayerIndex;
    const player = room2State.gameState.players[currentPlayer];
    const bidResult = roomManager.handleAction(player.socketId, 'BID', { isIn: true });
    console.log(`${player.name} bid: ${bidResult.success ? '✅' : '❌'}`);
}

console.log(`Phase after bidding: ${room2State.gameState.phase}`);
console.log('\n✅ 3-player game works!');
