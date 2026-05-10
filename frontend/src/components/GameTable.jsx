import { useEffect, useState } from "react";
import Card from "./Card.jsx";
import "./GameTable.css";
import "./GameTableMobile.css";
import "./GameTableResults.css";
import "./GameTableTable.css";
function GameTable({gameState,playerName,onGameAction,onLeaveRoom}){
    const [selectedCards,setSelectedCards]=useState([]);
    useEffect(() => {
        if (gameState.phase === 'CLEANUP'&&player?.index === 0) {
            const timer = setTimeout(() => {
                onGameAction('PROCESSTRICK', {});
            }, 1500);
            return () => clearTimeout(timer); 
        }
    }, [gameState.phase]);

    const player=gameState.players.find(p=>p.name===playerName);
    const currentPlayer=gameState.players[gameState.currentPlayerIndex];
    const isMyTurn=currentPlayer?.name===playerName;
    const avatarColors = ["#d95d39", "#2a9d8f", "#457b9d", "#b56576", "#6d597a"];

    function getPlayerInitials(name){
        return name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(part => part[0]?.toUpperCase())
            .join("");
    }

    function toggleCard(cardIndex){
        if(gameState.phase==="DEALERSWAP"|| gameState.phase==="TRICK"){
            
            if(selectedCards.includes(cardIndex)){
                setSelectedCards(selectedCards.filter(index => index!==cardIndex));
            }
            else{
                setSelectedCards([cardIndex]); 
            }
        }
        else{
            if(selectedCards.includes(cardIndex)){
                setSelectedCards(selectedCards.filter(index => index!==cardIndex));
            }
            else{
                setSelectedCards([...selectedCards, cardIndex]);
            }
        }
        
    }

    function handleBid(isIn){
        onGameAction("BID",{isIn});
    }
    function handleSwap(){
        onGameAction("SWAP",{cards:selectedCards});
        setSelectedCards([]);
    }
    function handleDealerSwap(){
        onGameAction("DEALERSWAP",{cardIndex:selectedCards[0]});
        setSelectedCards([]);
    }
    function handlePlayCard(){
        onGameAction("PLAYCARD",{cardIndex:selectedCards[0]});
        setSelectedCards([]);
    }
    function handleDeal(){
        onGameAction("STARTROUND",{});
    }

    const handleReturnToLobby = () => {
        onGameAction('GOBACKTOLOBBY', {});
    };
    
    const sortedPlayers = [...gameState.players].sort((a, b) => b.score - a.score);
    const isHost = player?.index === 0;

    return(
        <div className="gameContainer">
            {gameState.phase === "GAME_OVER" && (
                <div className="modalOverlay">
                    <div className="gameOverModal">
                        <h1 className="winnerTitle">Game Over</h1>
                        <h2 className="winnerName">{gameState.winner.name} Wins</h2>
                        
                        <div className="finalScores">
                            <h3>Final Scores</h3>
                            {sortedPlayers.map((p, index) => (
                                <div key={p.id} className={`scoreRow ${index === 0 ? "firstPlace" : ""}`}>
                                    <span className="rank">#{index + 1}</span>
                                    <span className="playerNameScore">{p.name}</span>
                                    <span className="playerScoreValue">{p.score} points</span>
                                </div>
                            ))}
                        </div>
                        
                        {isHost ? (
                            <button className="returnButton" onClick={handleReturnToLobby}>
                                Return to Lobby
                            </button>
                        ) : (
                            <p className="waitingText">Waiting for host's action...</p>
                        )}
                    </div>
                </div>
            )}
            <button onClick={onLeaveRoom} className="leaveRoomButton">Leave room</button>
            <div className="tableArea">
                <div className="playersContainer">
                    {gameState.players.map((p, seatIndex)=>{
                        const isDealer= gameState.dealerIndex===p.index;
                        const isYou = p.name === playerName;
                        const isCurrentTurn=currentPlayer?.index===p.index;
                        const isPlaying=p.isIn;
                        const avatarColor = avatarColors[p.index%avatarColors.length];
                        const hiddenHandCount=p.hand?.length || 0;
                        const visibleHiddenCards=Math.min(hiddenHandCount, 4);
                        const trickCount=p.tricksWon || 0;
                        const visibleTrickCards=Math.min(trickCount, 4);
                        const playerClasses=[
                            "playerAvatar",
                            `seat-${seatIndex + 1}`,
                            isDealer ? "dealer" : "",
                            isCurrentTurn ? "currentTurn" : "",
                            isPlaying ? "" : "playerOut",
                            isYou ? "you" : ""
                        ].filter(Boolean).join(" ");

                        return(
                            <div key={p.id} className={playerClasses}>
                                <div className="playerScore">{p.score}</div>
                                <div className="avatarCircle" style={{background:avatarColor}}>
                                    {getPlayerInitials(p.name)}
                                </div>
                                <div className="playerMeta">
                                    <div className="playerName">{p.name}</div>
                                    <div className="playerBadges">
                                        {isYou && <span className="playerBadge youBadge">You</span>}
                                        {isDealer && <span className="playerBadge dealerBadge">Dealer</span>}
                                        {isCurrentTurn && <span className="playerBadge turnBadge">Turn</span>}
                                        {!isPlaying && <span className="playerBadge outBadge">Out</span>}
                                        {trickCount > 0 && <span className="playerBadge trickBadge">{trickCount} tricks</span>}
                                    </div>
                                </div>
                                <div className="playerCards">
                                    {p.name!==playerName&&Array(visibleHiddenCards).fill(0).map((value ,index)=>(
                                        <Card key={index} faceDown className="opponentCardBack"/>
                                    ))}
                                    {p.name!==playerName&&hiddenHandCount > visibleHiddenCards && (
                                        <span className="cardCountBadge">+{hiddenHandCount - visibleHiddenCards}</span>
                                    )}
                                </div>
                                <div className="wonTricks">
                                    {Array(visibleTrickCards).fill(0).map((value,index)=>(
                                        <Card key={index} faceDown className="wonTrickCard"/>
                                    ))}
                                    {trickCount > visibleTrickCards && (
                                        <span className="trickCountBadge">+{trickCount - visibleTrickCards}</span>
                                    )}
                                </div>
                            </div>
                        )
                    })}
                </div>

                <div className="tableCenter">
                    {gameState.trumpSuit && gameState.phase!=="LOBBY" && gameState.phase!=="ROUND_OVER" &&(
                                <div className={`trumpContainer ${(gameState.trumpSuit=="Hearts" || gameState.trumpSuit=="Diamonds") ? "red" :"black"}`}>
                                    {gameState.trumpSuit=="Hearts" && "♥"}
                                    {gameState.trumpSuit=="Diamonds" && "♦"}
                                    {gameState.trumpSuit=="Spades" && "♠"}
                                    {gameState.trumpSuit=="Clubs" && "♣"}
                                </div>

                        )}
                   <div className="deckContainer">
                        
                        {gameState.deck.length >0 &&(gameState.phase === "BID" || gameState.phase === "SWAP" || gameState.phase === "DEALERSWAP")&&(
                            <>
                                <Card faceDown />
                                <div className="deckCount">{gameState.deck.length}</div>
                            </>
                        )}
                    </div> 
                   <div className="revealedTrump">
                        {gameState.revealedTrump && (gameState.phase === "BID" || gameState.phase === "SWAP" || gameState.phase === "DEALERSWAP")&&(
                            <Card card={gameState.revealedTrump}/>
                        )
                        }
                   </div>
                   <div className="playedCards">
                        {
                            gameState.table.map((tableEntry,index)=>(
                                <Card key={index} card={tableEntry.card}/>
                            ))
                        }
                   </div>
                </div>
            </div>
            <div className="playerArea">
                <div className="playerHand">
                    {player?.hand?.map((card,index)=>(
                        <Card 
                            key={index}
                            card={card}
                            selected={selectedCards.includes(index)}
                            onClick={()=>toggleCard(index)}
                        />
                    ))}
                </div>
                <div className="actions">
                    {
                        gameState.phase==="BID" &&isMyTurn&& (
                            <>
                                <button onClick={()=>handleBid(true)}>Bid In</button>
                                <button onClick={()=>handleBid(false)}>Bid Out</button>
                            </>
                        )
                    }
                    {
                        gameState.phase==="SWAP" &&isMyTurn&& (
                            <>
                                <button onClick={handleSwap} disabled={selectedCards.length>gameState.deck.length} >
                                    Swap ({selectedCards.length} selected, max:{gameState.deck.length})
                                </button>
                            </>
                        )
                    }
                    {
                        gameState.phase==="DEALERSWAP" &&isMyTurn&& (
                            <>
                                <button onClick={handleDealerSwap} disabled={selectedCards.length>1}>
                                    Dealer swap ({selectedCards.length} selected)
                                </button>
                            </>
                        )
                    }
                    {
                        gameState.phase==="TRICK" &&isMyTurn&& (
                            <>
                                <button onClick={handlePlayCard} disabled={selectedCards.length!==1}>Play selected card</button>
                            </>
                        )
                    }
                    {
                        gameState.phase==="ROUND_OVER" &&(gameState.dealerIndex+1)%gameState.players.length===player?.index&& (
                            <>
                                <button onClick={handleDeal}>Deal next round</button>
                            </>
                        )
                    }
                </div>
            </div>
        </div>
    )
}


export default GameTable;
