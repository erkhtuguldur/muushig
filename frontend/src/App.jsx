import { useState, useEffect,useRef } from "react";
import HomeScreen from "./components/HomeScreen.jsx";
import Lobby from "./components/Lobby.jsx";
import GameTable from "./components/GameTable.jsx";
function App(){
    const [screen,setScreen]=useState("home");
    const [connected,setConnected]=useState(false);
    const [playerName,setPlayerName]=useState("");
    const [roomId,setRoomId]=useState("");
    const [gameState,setGameState]=useState(null);
    const [error,setError]=useState(null);
    const ws=useRef(null);
    const WS_URL = import.meta.env.VITE_WS_URL || "ws://localhost:8080";

    useEffect(()=>{
        connectToServer();
        return ()=>ws.current.close();
    },[]);

    function connectToServer(){
        ws.current = new WebSocket(WS_URL);
        ws.current.onopen=()=>{
            console.log("Connected");
            setConnected(true);
        }
        ws.current.onclose=()=>{
            console.log("Disconnected");
            setConnected(false);
        }
        ws.current.onmessage =(event)=>{
            const data=JSON.parse(event.data);
            console.log("Received",data);

            switch(data.type){
                case "ROOM_CREATED":
                    setRoomId(data.roomId);
                    setGameState(data.gameState);
                    setScreen("lobby");
                    setError(null);
                    break;
                case "JOINED_ROOM":
                    setRoomId(data.roomId);
                    setError(null);
                    break;
                case "ACTION_SUCCESS":
                    if(data.newState){
                        setGameState(data.newState);
                        if(data.newState.phase !== "LOBBY") {
                            setScreen("game");
                        }
                    }
                    setError(null);
                    break;
                case "STATE_UPDATE":
                    setGameState(data.gameState);
                    if(data.gameState.phase==="LOBBY"){
                        setScreen("lobby");
                    }
                    else{
                        setScreen("game");
                    }
                    setError(null);
                    break;
                case "ERROR":
                    setError(data.message);
                    break;

            }
        }
    }

    const sendMessage = (message)=>{
        if(ws.current && ws.current.readyState === WebSocket.OPEN){
            ws.current.send(JSON.stringify(message));
        }
    }

    let content;
    if(connected){
        //create separate files for each and replace l8r
        if(screen==="home"){
            content=<HomeScreen onCreateRoom={createRoom} onJoinRoom={joinRoom}/>
        }
        else if(screen==="lobby"){
            content=<Lobby
                        gameState={gameState}
                        roomId={roomId}
                        playerName={playerName}
                        onStartGame={startGame}
                        onLeaveRoom={leaveRoom}
                    />
        }
        else if(screen==="game"){
            content=<GameTable
                        gameState={gameState}
                        playerName={playerName}
                        onGameAction={handleGameAction}
                        onLeaveRoom={leaveRoom}
                    />
        }
        else{
            content=<div>Error page</div>
        }
    }

    function createRoom(name){
        setPlayerName(name);
        sendMessage({
            type: "CREATE_ROOM",
            payload: {
                "playerName": name
                }
            });
    }
    function joinRoom(name,roomId){
        setPlayerName(name);
        setRoomId(roomId);
        sendMessage({
            type: "JOIN_ROOM",
            payload: {
                "roomId": roomId,
                "playerName": name
            }
            });
    }
    function leaveRoom(){
        ws.current.close();
        setScreen("home");
        setRoomId("");
        setGameState(null);
        setTimeout(connectToServer,1000);
    }
    function startGame(){
        sendMessage({ 
            type: 'GAME_ACTION', 
            payload: { actionType: 'STARTGAME' } });
    }

    function handleGameAction(actionType,data){
        sendMessage({
            type:"GAME_ACTION",
            payload:{actionType,data}
        });
    }

    return(
        <div>
            {error &&(
                <div className="errorPopup">
                        <div className="errorContent">
                            <p>{error}</p>
                            <button onClick={()=>setError(null)}>X</button>
                        </div>
                </div>
            )}
            {connected ? content : <p>Connecting to the server ...</p>}
        </div>
    )
}

export default App