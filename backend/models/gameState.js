import {Player} from '../models/player.js'
const createGameState=(playersData)=>{
    return {
        phase:"LOBBY",
        players:playersData.map(p=>(new Player(p.name, p.socketId, p.index,p.id))),
        table:[],
        deck:[],
        dealerIndex:null,
        currentPlayerIndex:null,
        revealedTrump:null,
        trumpSuit:null,
        winner:null,
        swapStartPlayerIndex:null
    }
}

export {createGameState}