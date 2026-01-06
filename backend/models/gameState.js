const createGameState=(playersData)=>{
    return {
        phase:"LOBBY",
        players:playersData.map(p=>({id:p.id,index:p.index, name:p.name,hand:[],score:0})),
        table:[],
        deck:[],
        dealerIndex:null,
        currentPlayerIndex:null,
        revealedTrump:null,
        trumpSuit:null
    }
}

export {createGameState}