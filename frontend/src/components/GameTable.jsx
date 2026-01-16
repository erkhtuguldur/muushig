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
        <div>
            <button onClick={onLeaveRoom}>Leave room</button>
            <h1>Game Table</h1>
            
            {isMyTurn ? <div>Your Turn</div>: <div>{currentPlayer?.name}'s turn</div>}
            <div>
                <div>{gameState.phase}</div>
                <div>Trump : {gameState.revealedTrump ? getSuitSymbol(gameState.revealedTrump.suit)+" "+gameState.revealedTrump.label:"None"}</div>
                <p>Players:</p>
                <div>
                    {gameState.players.map((p)=>{
                      
                      return <div key={p.name}>
                                <div>Name: {p.name}</div>
                                <div>Score: {p.score}</div>
                                <div>cards count: {p.hand?.length||0}</div>
                                <div>{p.isIn ? "Playing":"Skipping"}</div>
                            </div>
                    })}
                </div>
            </div>
        </div>
    )
}


export default GameTable;