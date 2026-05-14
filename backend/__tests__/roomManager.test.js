import { roomManager } from '../roomManager.js';

describe('RoomManager', () => {
  beforeEach(() => {
    roomManager.rooms.clear();
    roomManager.socketRoomMap.clear();
  });

  test('createRoom generates valid room', () => {
    const result = roomManager.createRoom('Alice', 'socket1');
    
    expect(result.roomId).toBeDefined();
    expect(result.roomId.length).toBe(16);
    expect(result.gameState.players.length).toBe(1);
    expect(result.gameState.players[0].name).toBe('Alice');
  });

  test('joinRoom adds player successfully', () => {
    const { roomId } = roomManager.createRoom('Alice', 'socket1');
    const result = roomManager.joinRoom(roomId, 'Bob', 'socket2');
    
    expect(result.success).toBe(true);
    const room = roomManager.getRoom(roomId);
    expect(room.gameState.players.length).toBe(2);
  });

  test('joinRoom rejects invalid room', () => {
    const result = roomManager.joinRoom('xxxx', 'Bob', 'socket2');
    
    expect(result.success).toBe(false);
    expect(result.message).toContain("doesn't exist");
  });

  test('createRoom rejects invalid player names', () => {
    expect(roomManager.createRoom('', 'socket1').success).toBe(false);
    expect(roomManager.createRoom('   ', 'socket1').success).toBe(false);
    expect(roomManager.createRoom('A very very very long player name', 'socket1').success).toBe(false);
  });

  test('joinRoom rejects duplicate player names', () => {
    const { roomId } = roomManager.createRoom('Alice', 'socket1');
    const result = roomManager.joinRoom(roomId, 'Alice', 'socket2');

    expect(result.success).toBe(false);
    expect(result.message).toContain('already taken');
  });

  test('joinRoom rejects invalid player names', () => {
    const { roomId } = roomManager.createRoom('Alice', 'socket1');

    expect(roomManager.joinRoom(roomId, '', 'socket2').success).toBe(false);
    expect(roomManager.joinRoom(roomId, '   ', 'socket2').success).toBe(false);
    expect(roomManager.joinRoom(roomId, 'A very very very long player name', 'socket2').success).toBe(false);
  });

  test('joinRoom rejects 6th player', () => {
    const { roomId } = roomManager.createRoom('Alice', 'socket1');
    
    roomManager.joinRoom(roomId, 'Bob', 'socket2');
    roomManager.joinRoom(roomId, 'Carol', 'socket3');
    roomManager.joinRoom(roomId, 'Dave', 'socket4');
    roomManager.joinRoom(roomId, 'Eve', 'socket5');
    
    const result = roomManager.joinRoom(roomId, 'Frank', 'socket6');
    expect(result.success).toBe(false);
    expect(result.message).toContain('full');
  });

  test('getRoomIdBySocket returns correct roomId', () => {
    const { roomId } = roomManager.createRoom('Alice', 'socket1');
    
    const foundRoomId = roomManager.getRoomIdBySocket('socket1');
    expect(foundRoomId).toBe(roomId);
  });

  test('disconnect removes player in LOBBY', () => {
    const { roomId } = roomManager.createRoom('Alice', 'socket1');
    roomManager.joinRoom(roomId, 'Bob', 'socket2');
    
    roomManager.disconnect('socket2');
    
    const room = roomManager.getRoom(roomId);
    expect(room.gameState.players.length).toBe(1);
    expect(room.gameState.players[0].name).toBe('Alice');
  });

  test('handleAction STARTGAME works with host', () => {
    const { roomId } = roomManager.createRoom('Alice', 'socket1');
    roomManager.joinRoom(roomId, 'Bob', 'socket2');
    
    const result = roomManager.handleAction('socket1', 'STARTGAME', {});
    
    expect(result.success).toBe(true);
    const room = roomManager.getRoom(roomId);
    expect(room.status).toBe('PLAYING');
    expect(room.gameState.phase).toBe('SWAP');
  });

  test('handleAction STARTGAME rejects non-host', () => {
    const { roomId } = roomManager.createRoom('Alice', 'socket1');
    roomManager.joinRoom(roomId, 'Bob', 'socket2');
    
    const result = roomManager.handleAction('socket2', 'STARTGAME', {});
    
    expect(result.success).toBe(false);
    expect(result.message).toContain('host');
  });

  test('handleAction STARTGAME rejects when fewer than 2 players are in lobby', () => {
    roomManager.createRoom('Alice', 'socket1');

    const result = roomManager.handleAction('socket1', 'STARTGAME', {});

    expect(result.success).toBe(false);
    expect(result.message).toContain('Not enough players');
  });

  test('handleAction rejects players that are not in a room', () => {
    const result = roomManager.handleAction('missing-socket', 'STARTGAME', {});

    expect(result.success).toBe(false);
    expect(result.message).toContain('not in a room');
  });
});
