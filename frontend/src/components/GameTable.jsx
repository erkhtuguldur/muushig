import { useState } from "react";

function GameTable({gameState,playerName,onGameAction,onLeaveRoom}){
    const [selectedCards,setSelectedCards]=useState([]);
    const player=gameState.players.find(p=>p.name===playerName);
    const currentPlayer=gameState.players[gameState.currentPlayerIndex];
    const isMyTurn=currentPlayer?.name===playerName;

    function getSuitSymbol(suit){
    let symbol;
    switch(suit){
        case "Hearts":
            symbol="♥";
            break;
        case "Diamonds":
            symbol="♦";
            break;
        case "Clubs":
            symbol="♣";
            break;
        case "Spades":
            symbol="♠";
            break;
        default :
            symbol="?";
            break;
    }
        return symbol;
    }

    return(
        <div className="gameContainer">
            <div className="tableArea">
                <div className="playersContainer">
                    {/* map players here */}
                </div>

                <div className="tableCenter">
                   <div className="deckContainer"></div> 
                   <div className="revealedTrump"></div>
                   <div className="playedCards"></div>
                   <div className="tricks"></div>
                </div>
            </div>
            <div className="playerArea">
                <div className="playerHand"></div>
                <div className="actions"></div>
            </div>
        </div>
    )
}


export default GameTable;