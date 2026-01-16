import { useState } from "react";
import Card from "./Card.jsx"
function GameTable({gameState,playerName,onGameAction,onLeaveRoom}){
    const [selectedCards,setSelectedCards]=useState([]);
    const player=gameState.players.find(p=>p.name===playerName);
    const currentPlayer=gameState.players[gameState.currentPlayerIndex];
    const isMyTurn=currentPlayer?.name===playerName;
    const avatarColors = ["#FF6B6B", "#4ECDC4", "#45B7D1", "#FFA07A", "#98D8C8"];

    return(
        <div className="gameContainer">
            <div className="tableArea">
                <div className="playersContainer">
                    {gameState.players.map((p)=>{
                        const isDealer= gameState.dealerIndex===p.index;
                        const isCurrentTurn=currentPlayer?.index===p.index;
                        const avatarColor = avatarColors[p.index%avatarColors.length];
                        return(
                            <div key={p.id} className={`playerAvatar ${isDealer ? "dealer" : ""} ${isCurrentTurn? "currentTurn":""}`}>
                                <div className="playerScore">{p.score}</div>
                                <div className="avatarCircle" style={{background:avatarColor}}></div>
                                <div className="playerName">{p.name}</div>
                                <div className="playerCards">
                                    {Array(p.hand?.length||0).fill(0).map((value ,index)=>(
                                        <Card key={index} faceDown/>
                                    ))}
                                </div>
                            </div>
                        )
                    })}
                </div>

                <div className="tableCenter">
                   <div className="deckContainer">
                        {gameState.deck.length >0 &&(
                            <>
                                <Card faceDown />
                                <div className="deckCount">{gameState.deck.length}</div>
                            </>
                        )}
                    </div> 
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