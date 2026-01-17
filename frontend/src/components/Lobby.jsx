import "./Lobby.css"
import { useState } from "react";
function Lobby({gameState,roomId,playerName,onStartGame,onLeaveRoom}){
    const [copied, setCopied] = useState(false);
    const isHost=gameState.players[0]?.name===playerName;
    const playerCount=gameState.players.length;
    let content;
    if(isHost){
        content=<div className="lobbyButtons">
            {playerCount<2 && <p style={{textAlign: 'center', color: '#ffc107'}}>Need at least 2 players</p>}
            <button onClick={onStartGame} disabled={playerCount<2} style={{background: '#28a745', color: 'white'}}>
                Start Game
            </button>
        </div>
    }
    else{
        content=<div>
            <p style={{textAlign: 'center'}}>Waiting for the host to start the game</p>
        </div>
    }

    function copyRoomId(){
        navigator.clipboard.writeText(roomId);
        setCopied(true);
        setTimeout(() => setCopied(false), 1000);
    }
    

    return (
        <div className="lobbyContainer">
            <div className="lobbyCard">
                <h2>Game Lobby</h2>

                <div className="roomCode">
                    Room: {roomId}
                    <button onClick={copyRoomId} className="copyRoomButton">
                        {copied ? 'Copied!' : 'Copy'}
                    </button>
                </div>
                
                <p style={{textAlign: 'center'}}>Players: {playerCount}/5</p>
                
                <ul className="playerList">
                    {gameState.players.map((player,i)=>(
                        <li key={player.id} className={i===0 ? "hostStyle" : ""}>
                            {player.name} {i===0 && "(Host)"}
                        </li>
                    ))}
                </ul>
                
                {content}
                
                <button onClick={onLeaveRoom} className="leaveButton">
                    Leave Room
                </button>
            </div>
        </div>
    )
}

export default Lobby;