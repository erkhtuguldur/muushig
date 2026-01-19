import {createDeck, shuffle, deal} from './deck.js';
import {getWinningCard} from './evaluator.js';
function startRound(gameState){
    if(!(gameState.phase=="LOBBY" || gameState.phase=="ROUND_OVER")){
        return { success: false, message: "Invalid request" };
    }
    else{
        gameState.phase="BID";
        gameState.table=[];
        for(let player of gameState.players){
            player.isIn = true;
            player.hand = [];
            player.tricksWon = 0;
        }
        gameState.dealerIndex= gameState.dealerIndex==null ? 0: (gameState.dealerIndex+1)%gameState.players.length;
        gameState.deck=shuffle(createDeck());
        for(let player of gameState.players){
            for(let i=0;i<5;i++){
                player.hand.push(gameState.deck.pop())
            }
        }
        gameState.revealedTrump=gameState.deck.pop();
        gameState.trumpSuit=gameState.revealedTrump.suit;
        gameState.currentPlayerIndex = (gameState.dealerIndex + 1) % gameState.players.length;
        return { success: true, message: "A new round started" };
    }
}

function handleBid(gameState,playerIndex, isIn){
    if(gameState.phase!="BID" || playerIndex!=gameState.currentPlayerIndex){
        return { success: false, message: "Not your turn or wrong phase" };
    }
    else{
        gameState.phase="BID";
        if(canPlayerBidOut(gameState,playerIndex)){
            gameState.players[playerIndex].isIn=isIn;
        }
        else{
            gameState.players[playerIndex].isIn=true;
        }
        const allDecided=gameState.players.every(p=>p.isIn !=null);
        if(allDecided){
                gameState.phase="SWAP";
                gameState.currentPlayerIndex = (gameState.dealerIndex + 1) % gameState.players.length;
                if (gameState.players[gameState.currentPlayerIndex].isIn == false) {
                    moveToNextActivePlayer(gameState);
                }
                gameState.swapStartPlayerIndex = gameState.currentPlayerIndex;
        }
        else{
            gameState.currentPlayerIndex = (gameState.currentPlayerIndex + 1) % gameState.players.length;
        }
            return { success: true };
        
    }
}

function moveToNextActivePlayer(gameState) {
    gameState.currentPlayerIndex = (gameState.currentPlayerIndex + 1) % gameState.players.length;
    if (gameState.players[gameState.currentPlayerIndex].isIn === false) {
        moveToNextActivePlayer(gameState); 
    }
}

function canPlayerBidOut(gameState, playerIndex) {
    const inCount = gameState.players.filter(p => p.isIn === true).length;
    const playersRemaining = gameState.players.length - (gameState.players.filter(p => p.isIn !== null).length);

    if(inCount + playersRemaining <= 2){
        return false;
    }
    return true;
}

function handleSwaps(gameState,playerIndex,swapCards){
    if(gameState.phase!="SWAP" || playerIndex!=gameState.currentPlayerIndex){
        return { success: false, message: "Not your turn or wrong phase" };
    }
    if(new Set(swapCards).size !== swapCards.length){
        return { success: false, message: "Duplicate card indices not allowed" };
    }
    const player = gameState.players[gameState.currentPlayerIndex];
    if(swapCards.some(idx => idx >= player.hand.length)) {
        return { success: false, message: "Card index out of bounds" };
    }
    if(gameState.deck.length<swapCards.length){
        return { success: false, message: "Not enough cards left" };
    }
    else{
        for(let index of swapCards){
            player.hand[index]=gameState.deck.pop();
        }        
        moveToNextActivePlayer(gameState);

        if(gameState.deck.length==0||gameState.currentPlayerIndex===gameState.swapStartPlayerIndex){
            if(gameState.players[gameState.dealerIndex].isIn){
                gameState.currentPlayerIndex = gameState.dealerIndex;
                gameState.phase="DEALERSWAP";
                return { success: true, message: "Swap completed, moving to dealer swap" };
            } else {
                gameState.phase="TRICK";
                gameState.currentPlayerIndex=gameState.dealerIndex;
                moveToNextActivePlayer(gameState);
                return { success: true, message: "All players swapped, dealer is out, starting tricks" };
            }
        }
        
        return { success: true, message: "Cards swapped" };
        
    }

}

function handleDealerSwap(gameState,playerIndex,swapCard){
    if(gameState.phase!="DEALERSWAP" || playerIndex!=gameState.dealerIndex){
        return { success: false, message: "Not your turn or wrong phase" };
    }
    if(swapCard){
        gameState.players[gameState.dealerIndex].hand[swapCard]=gameState.revealedTrump;
    }
    gameState.phase="TRICK";
    moveToNextActivePlayer(gameState);
    return { success: true, message: "Dealer swap completed" };
}


function handlePlayCard(playerIndex,cardIndex,gameState){
    const player=gameState.players[playerIndex];
    const card = player.hand[cardIndex]
    if(!card || cardIndex < 0 || cardIndex >= player.hand.length){
        return { success: false, message: "Invalid card index" };
    }
    let success=false;
    let message='';
    let systemMessage='Trick in progress';
    if(gameState.phase!="TRICK" || playerIndex!=gameState.currentPlayerIndex){
        return { success, message: "Not your turn or wrong phase" };
    }
    if(gameState.table.length==0){
        gameState.table.push({card,playerIndex });
        player.hand.splice(cardIndex,1);
        success=true;
        message="Card placed successfully";
    }
    else{
        if(isValidMove(card,playerIndex,gameState)){
            gameState.table.push({card,playerIndex });
            player.hand.splice(cardIndex,1);
            success=true;
            message="Card placed successfully";
        }
        else{
            success=false;
            message="Card not allowed, play another card";
            return {success,message,systemMessage};
        }
    }

    if(gameState.table.length==gameState.players.filter(p => p.isIn).length){
        gameState.phase="CLEANUP";
        systemMessage='Trick completed'
    }
    else{
        moveToNextActivePlayer(gameState);
    }
    return {success,message,systemMessage};
    //accept a single card from a single player and add it to the table.
    //make sure to enforce rules
    //also add a helper to check if the move is valid 
}

function isValidMove(playerCard,playerIndex,gameState){
    const leadingCard=gameState.table[0].card;
    const player=gameState.players[playerIndex];
    let validity=false;
    const playerTrumpCards=player.hand.filter(card =>{if (card.suit==gameState.trumpSuit) return true;});

    if(leadingCard.suit==gameState.trumpSuit){
        if(playerTrumpCards.length==0){
            validity=true;
        }
        else{
            //could just check playerCard's suit if its trump but idk
            const exists = playerTrumpCards.some(trumpCard => 
                trumpCard.value === playerCard.value && 
                trumpCard.suit === playerCard.suit
            );
            if(exists) validity =true;
        }
    }
    else{
        const playerLeadSuitCards=player.hand.filter(card =>{if (card.suit==leadingCard.suit) return true;});
        if(playerLeadSuitCards.length==0){
            if(playerTrumpCards.length==0){
            validity=true;
            }
            else{
                const exists = playerTrumpCards.some(trumpCard => 
                    trumpCard.value === playerCard.value && 
                    trumpCard.suit === playerCard.suit
                );
                if(exists) validity =true;
            }
        }
        else{
            const exists = playerLeadSuitCards.some(leadSuitCard => 
                leadSuitCard.value === playerCard.value && 
                leadSuitCard.suit === playerCard.suit
            );
            if(exists) validity =true;
        }
    }
    return validity;
}

function handleTrick(gameState){
    //after a trick is played, clean up and evaluate the winner, give out score points, and set 
    //the starting player for the next. 
    if(gameState.phase!=="CLEANUP"){
        return { success: false, message: "Trick not over" };
    }

    const table =gameState.table
    const trumpSuit=gameState.trumpSuit;
    const leadSuit=gameState.table[0].card.suit;
    const winnerCard = getWinningCard(table,trumpSuit,leadSuit);
    //tricksWon
    const trickWinner = gameState.players[winnerCard.playerIndex];
    trickWinner.tricksWon++;

    gameState.currentPlayerIndex=winnerCard.playerIndex;

    gameState.table=[];

    if(trickWinner.hand.length==0){
        //distribute score, +5 for no tricks won
        for(let player of gameState.players){
            if(player.isIn){
                player.tricksWon==0 ? player.score-=5 : player.score+=player.tricksWon;
            }
        }
        if(!checkGameWinner(gameState)) {
        gameState.phase = "ROUND_OVER";
        for(let player of gameState.players){
            player.tricksWon = 0;
        }
        
    }
    }
    else {
    gameState.phase = "TRICK";
    }
    return { success: true, message: "Trick processed" };
}

function checkGameWinner(gameState) {
    for (let player of gameState.players) {
        if (player.score >= 15) {
            gameState.winner = player;
            gameState.phase = "GAME_OVER";
            return true;
        }
    }
    return false;
}

function goToLobby(gameState){
    if(gameState.phase!=="GAME_OVER"){
        return { success: false, message: "Game is not over" };
    }
    gameState.phase="LOBBY";
    return  { success: true, message: "Back to lobby" };
}

export { startRound, handleBid, handleSwaps, handleDealerSwap, handlePlayCard, handleTrick, canPlayerBidOut,goToLobby };

