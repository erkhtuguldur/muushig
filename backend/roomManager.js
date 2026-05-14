import { createGameState } from './models/gameState.js';
import * as Engine from './logic/engine.js';
import { Player } from './models/player.js';
import * as crypto from "node:crypto";



class RoomManager {
    constructor() {
        this.rooms = new Map();
        this.socketRoomMap = new Map();
    }
    createRoom(hostName,socketId){
        if(!hostName || typeof hostName !== 'string') {
            return { success: false, message: 'Player name required' };
        }
        const trimmedName = hostName.trim();
        if(trimmedName.length < 1 || trimmedName.length > 20) {
            return { success: false, message: 'Player name must be 1-20 characters' };
        }

        const roomId = crypto.randomBytes(8).toString('hex');
        const hostPlayer={
            id:1,
            name:trimmedName,
            socketId:socketId,
            index:0
        }

        const gameState=createGameState([hostPlayer])
        this.rooms.set(roomId,{
            gameState:gameState,
            status:"LOBBY",
            createdAt:Date.now()
        });
        this.socketRoomMap.set(socketId,roomId);

        return {roomId,gameState}
    }
    joinRoom(roomId,playerName,socketId){
        if(!this.rooms.has(roomId)){
            return {success:false, message:"Room doesn't exist"};
        }
        
        if(!playerName || typeof playerName !== 'string') {
            return { success: false, message: 'Player name required' };
        }
        const trimmedName = playerName.trim();
        if(trimmedName.length < 1 || trimmedName.length > 20) {
            return { success: false, message: 'Player name must be 1-20 characters' };
        }
        
        const room=this.getRoom(roomId);
        
        if(room.gameState.players.some(p => p.name === trimmedName)) {
            return { success: false, message: 'Player name already taken in this room' };
        }
        if(room.gameState.players.length>=5){
            return {success:false, message:"Room full (max 5 players)"};
        }
        else if(room.status !== "LOBBY"){
            return {success:false, message:"Can't join the room while a game is active"};
        }
        else{
            const newIndex = room.gameState.players.length; 
            const newId = newIndex + 1; 
            const newPlayer = new Player(trimmedName, socketId, newIndex, newId);
            room.gameState.players.push(newPlayer);
            this.socketRoomMap.set(socketId, roomId);
            return { success: true, message:"Successfully joined the room" };
        }
    }

    getRoom(roomId){
        if(this.rooms.has(roomId)){
            return this.rooms.get(roomId);
        }
        else{
            return null;
        }
    }

    getRoomIdBySocket(socketId){
        return this.socketRoomMap.has(socketId) ? this.socketRoomMap.get(socketId) : null;
    }

    disconnect(socketId){
        const roomId = this.getRoomIdBySocket(socketId);
        if(!roomId) return;
        
        const room = this.getRoom(roomId);
        
        if(room.status === "LOBBY"){
            const playerIndex = room.gameState.players.findIndex(p => p.socketId === socketId);
            if(playerIndex !== -1){
                room.gameState.players.splice(playerIndex, 1);

                room.gameState.players.forEach((p, i) => {
                    p.index = i;
                    p.id = i + 1;
                });
            }
            if(room.gameState.players.length === 0){
                this.rooms.delete(roomId);
            }
        } 
        else {
            const playerIndex = room.gameState.players.findIndex(p => p.socketId === socketId);
            if(playerIndex !== -1){
                const playerName = room.gameState.players[playerIndex].name;
                const wasDealer = playerIndex === room.gameState.dealerIndex;
                const dealerId = room.gameState.players[room.gameState.dealerIndex]?.id;
                
                room.gameState.players.splice(playerIndex, 1);

                room.gameState.players.forEach((p, i) => {
                    p.index = i;
                    p.id = i + 1;
                });
                
                if(wasDealer) {
                    room.gameState.dealerIndex = playerIndex >= room.gameState.players.length 
                        ? 0 
                        : playerIndex;
                } 
                else {
                    const newDealerIndex = room.gameState.players.findIndex(p => p.id === dealerId);
                    if(newDealerIndex !== -1) {
                        room.gameState.dealerIndex = newDealerIndex;
                    } else {
                        room.gameState.dealerIndex = 0;
                    }
                }
                
                console.log(`${playerName} disconnected, ${room.gameState.players.length} players remain`);
                
                if(room.gameState.players.length < 2) {
                    room.status = 'LOBBY';
                    room.gameState = createGameState(room.gameState.players);
                    console.log('Not enough players, returning to lobby');
                } 
                else {
                    room.gameState.phase = 'ROUND_OVER';
                    Engine.startRound(room.gameState);
                    this.processForcedBids(room.gameState);
                    console.log('Round restarted with remaining players');
                }
            }
        }
        this.socketRoomMap.delete(socketId);
    }

    deleteRoom(roomId){
        this.rooms.delete(roomId);
        for (let [key, value] of this.socketRoomMap.entries()) {
            if (value === roomId) {
                this.socketRoomMap.delete(key);
            }
        }
    }

    handleAction(socketId, actionType, payload) {
        const roomId = this.socketRoomMap.get(socketId);
        if(!roomId) return { success: false, message: "Player not in a room" };
        const room = this.getRoom(roomId);
        if(!room) return { success: false, message: "Room not found" };
        const player = room.gameState.players.find(p => p.socketId === socketId);
        if(!player) return { success: false, message: "Player not found in room" };
    
        const playerIndex = player.index;

        if(room.status === "LOBBY"){
            if(actionType === "STARTGAME"){
                if(playerIndex !== 0){
                    return { success: false, message: "Only the host can start the game" };
                }
                if(room.gameState.players.length < 2){
                    return { success: false, message: "Not enough players" };
                }
                
                Engine.startRound(room.gameState);
                room.status = "PLAYING";
                this.processForcedBids(room.gameState);
                return { success: true, newState: room.gameState, actionType };
            }
            return { success: false, message: "Game has not started yet" };
        }
        let result = { success: false, message: "Unknown action" };

        switch(actionType) {
            case "STARTROUND":
                const nextDealer = room.gameState.dealerIndex === null ? 
                    0: (room.gameState.dealerIndex + 1) % room.gameState.players.length;
                
                if(playerIndex !== nextDealer){
                    return { success: false, message: "Only the next dealer can start a round" };
                }
                result = Engine.startRound(room.gameState);
                if(result.success) {
                    this.processForcedBids(room.gameState);
                }
                break;
            case "BID":
                if(typeof payload.isIn !== 'boolean') {
                    return { success: false, message: "isIn must be true or false" };
                }
                result = Engine.handleBid(room.gameState, playerIndex, payload.isIn);
                break;
                
            case "SWAP":
                if(!Array.isArray(payload.cards)) {
                    return { success: false, message: "cards must be an array" };
                }
                if(payload.cards.some(c => typeof c !== 'number' || c < 0)) {
                    return { success: false, message: "Invalid card indices" };
                }
                result = Engine.handleSwaps(room.gameState, playerIndex, payload.cards);
                break;
                
            case 'DEALERSWAP':
                if(payload.cardIndex < 0) {
                    return { success: false, message: "Invalid card index" };
                }
                result = Engine.handleDealerSwap(room.gameState, playerIndex, payload.cardIndex);
                break;
                
            case 'PLAYCARD':                
                if(typeof payload.cardIndex !== 'number' || payload.cardIndex < 0) {
                    return { success: false, message: "Invalid card index" };
                }                
                result = Engine.handlePlayCard(playerIndex, payload.cardIndex, room.gameState);
                break;
                
            case 'PROCESSTRICK':
                result = Engine.handleTrick(room.gameState);
                break;
            
            case 'GOBACKTOLOBBY':
                if(playerIndex !== 0) {
                    return { success: false, message: "Only host can return to lobby" };
                }
                result = Engine.goToLobby(room.gameState);
                if(result.success) {
                    room.status = 'LOBBY';
                    room.gameState = createGameState(room.gameState.players);
                }
                break    

            default:
                return { success: false, message: "Invalid action type" };
        }
        if(result.success) {
            if(actionType === "BID") {
                this.processForcedBids(room.gameState);
            }
            return { success: true, newState: room.gameState, actionType };
        } else {
            return { success: false, message: result.message };
        }
    }

    processForcedBids(gameState) {
        while (gameState.phase === "BID") {
            const currentPlayer = gameState.currentPlayerIndex;
            if (!Engine.canPlayerBidOut(gameState, currentPlayer)) {
                Engine.handleBid(gameState, currentPlayer, true);
            } else {
                break;
            }
        }
    }


    cleanupRooms() {
        const now = Date.now();
        const ROOM_MAX_AGE = 6 * 60 * 60 * 1000; 

        for (const [roomId, room] of this.rooms) {
            const roomAge = now - room.createdAt;
            if (roomAge > ROOM_MAX_AGE) {
                this.deleteRoom(roomId);
            }
        }
    }
}   

export const roomManager = new RoomManager();

const cleanupInterval = setInterval(() => {
    roomManager.cleanupRooms();
}, 5 * 60 * 1000);
cleanupInterval.unref?.();
