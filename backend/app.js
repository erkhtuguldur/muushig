import { WebSocketServer } from "ws";
import { roomManager } from "./roomManager.js"
import * as crypto from "node:crypto";

const PORT = process.env.PORT || 8080;
const wss = new WebSocketServer({ port: PORT });
console.log(`WebSocket server running on port ${PORT}`);
const sockets = new Map(); //socketId to sockets
const rateLimits = new Map(); // socketId to array of timestamps

function checkRateLimit(socketId) {
    const now = Date.now();
    const window = 10 * 1000; 
    const maxActions = 20;
    
    if (!rateLimits.has(socketId)) {
        rateLimits.set(socketId, []);
    }
    
    const timestamps = rateLimits.get(socketId);
    const recentTimestamps = timestamps.filter(t => now - t < window);
    
    if (recentTimestamps.length >= maxActions) {
        return false; 
    }
    
    recentTimestamps.push(now);
    rateLimits.set(socketId, recentTimestamps);
    return true;
}

wss.on("connection", function connection(socket){
    socket._id=crypto.randomBytes(4).toString('hex');
    sockets.set(socket._id, socket);
    console.log(`New client connected: ${socket._id}`);
    socket.send(JSON.stringify({ type: 'CONNECTED', message: 'Connected to Muushig server' }));

    socket.on("message", function message(data){
        try {
            let receivedData;
            try {
                receivedData = JSON.parse(data);
            } catch (error) {
                socket.send(JSON.stringify({ type: 'ERROR', message: 'Malformed JSON' }));
                return;
            }

            const type = receivedData.type;
            const payload = receivedData.payload || {};

            if (!checkRateLimit(socket._id)) {
                socket.send(JSON.stringify({ 
                    type: "ERROR", 
                    message: "Rate limit exceeded. Slow down" 
                }));
                return;
            }

            switch(type){
                case "CREATE_ROOM":
                    const playerName = payload.playerName;
                    
                    const createResult = roomManager.createRoom(playerName, socket._id);
                    if(createResult.success === false) {
                        socket.send(JSON.stringify({ type: 'ERROR', message: createResult.message }));
                        return;
                    }
                    socket.send(JSON.stringify({ 
                        type: 'ROOM_CREATED', 
                        roomId: createResult.roomId, 
                        gameState: createResult.gameState 
                    }));
                    break;

                case "JOIN_ROOM":
                    const joinRoomId = payload.roomId;
                    const joinPlayerName = payload.playerName;
                    
                    if(!joinRoomId || !joinPlayerName) {
                        socket.send(JSON.stringify({ type: 'ERROR', message: 'Room ID and player name required' }));
                        return;
                    }
                    
                    const joinResult = roomManager.joinRoom(joinRoomId, joinPlayerName, socket._id);
                    
                    if(joinResult.success) {
                        const room = roomManager.getRoom(joinRoomId);
                        const joiningPlayer = room.gameState.players.find(p => p.socketId === socket._id);
                            broadcastToRoom(joinRoomId, room.gameState, {
                                type: 'PLAYER_JOINED',
                                playerName: joiningPlayer.name,
                                playerIndex: joiningPlayer.index
                            });
                        
                        socket.send(JSON.stringify({ 
                            type: 'JOINED_ROOM', 
                            message: joinResult.message,
                            roomId: joinRoomId
                        }));
                    } else {
                        socket.send(JSON.stringify({ 
                            type: 'ERROR', 
                            message: joinResult.message 
                        }));
                    }
                    break;

                case "GAME_ACTION":
                    const actionType = payload.actionType;
                    const actionData = payload.data || {};
                    
                    if(!actionType) {
                        socket.send(JSON.stringify({ type: 'ERROR', message: 'Action type required' }));
                        return;
                    }
                    
                    const actionResult = roomManager.handleAction(socket._id, actionType, actionData);
                    
                    if(actionResult.success) {
                        const roomId = roomManager.getRoomIdBySocket(socket._id);
                        const player = roomManager.getRoom(roomId).gameState.players.find(p => p.socketId === socket._id);

                        broadcastToRoom(roomId, actionResult.newState, {
                            type: actionType,
                            playerName: player.name,
                            playerIndex: player.index,
                            data: actionData
                        });
                        
                        socket.send(JSON.stringify({ 
                            type: 'ACTION_SUCCESS', 
                            actionType: actionResult.actionType
                        }));
                    } else {
                        socket.send(JSON.stringify({ 
                            type: 'ERROR', 
                            message: actionResult.message 
                        }));
                    }
                    break;

                default:
                    socket.send(JSON.stringify({ type: 'ERROR', message: 'Unknown message type' }));
            }
        }
        catch (error) {
            console.error(`Error handling message from ${socket._id}:`, error);
            socket.send(JSON.stringify({ 
                type: 'ERROR', 
                message: 'Internal server error' 
            }));
        }
    });

    socket.on("close", function error(code, reason){
        const roomId = roomManager.getRoomIdBySocket(socket._id);
        
        if(roomId) {
            const room = roomManager.getRoom(roomId);
            const player = room?.gameState.players.find(p => p.socketId === socket._id);
            const playerName = player?.name || "Unknown";
            
            console.log(`Player ${playerName} has left`);

            roomManager.disconnect(socket._id);

            const updatedRoom = roomManager.getRoom(roomId);
            if(updatedRoom) {
                broadcastToRoom(roomId, updatedRoom.gameState, {
                    type: 'PLAYER_DISCONNECTED',
                    playerName: playerName
                });
            }
        }
        sockets.delete(socket._id);
        rateLimits.delete(socket._id); 
    });
});

function broadcastToRoom(roomId, gameState, lastAction = null){
    const room = roomManager.getRoom(roomId);
    
    for(let player of room.gameState.players){
        const socket = sockets.get(player.socketId);
        if(player.isConnected && socket && socket.readyState === WebSocket.OPEN){
            const personalizedState = filterStateForPlayer(gameState, player.index);
            
            socket.send(JSON.stringify({
                type: 'STATE_UPDATE',
                gameState: personalizedState,
                lastAction: lastAction
            }));
        }
    }
}

function filterStateForPlayer(gameState,playerIndex){
    const clientGameState = JSON.parse(JSON.stringify(gameState));
    for(let player of clientGameState.players){
        if(playerIndex!==player.index){
            player.hand=Array(player.hand.length).fill(null);
        }
    }
    clientGameState.deck = new Array(clientGameState.deck.length).fill(null);
    return clientGameState;
}
