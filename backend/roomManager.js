import { createGameState } from './models/gameState.js';
import * as Engine from './logic/engine.js';
import * as crypto from "node:crypto";



class RoomManager {
    constructor() {
        this.rooms = new Map();
        this.socketRoomMap = new Map();
    }
    createRoom(hostName,socketId){
        const roomId = crypto.randomBytes(2).toString('hex');
        const hostPlayer={
            id:1,
            name:hostName,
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
        const room=this.getRoom(roomId);
        if(room.gameState.players.length>=5){
            return {success:false, message:"Room full"};
        }
        else if(!room.status=="LOBBY"){
            return {success:false, message:"Can't join the room while a game is active"};
        }
        else{
            const newIndex = room.gameState.players.length; 
            const newId = newIndex + 1; 
            const newPlayer = new Player(playerName, socketId, newIndex, newId);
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
            //Implement logic to handle if player disconnects
            //Probably will allow reconnect. 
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
}   

export const roomManager = new RoomManager();