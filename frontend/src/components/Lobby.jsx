function Lobby({gameState,roomId,playerName,onStartGame,onLeaveRoom}){
    const isHost=gameState.players[0]?.name===playerName;
    const playerCount=gameState.players.length;
    let content;
    if(isHost){
        content=<div>
            {playerCount<2 &&<p>Need atleast 2 players</p>}
            <button onClick={onStartGame} disabled={playerCount<2}>Start Game</button>
        </div>
    }
    else{
        content=<div>
            <p>Waiting for the host to start the game</p>
        </div>
    }
    

    return (
        <div>
            <button onClick={onLeaveRoom}>Back</button>
            <h2>Game Lobby</h2>
            <h3>Room ID : {roomId}</h3>
            <h4>Player count: {playerCount}/5 </h4>
            <h4>Players:</h4>
            <ul>
                {gameState.players.map((player,i)=>(
                    <li key={player.id} className={i===0 ? "hostStyle" : "playerStyle"}>Name : {player.name} <span>{i===0 && "(Host)"}</span></li>
                ))}
            </ul>
            {content}
        </div>
    )
}

export default Lobby;