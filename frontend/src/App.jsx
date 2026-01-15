import { useState, useEffect,useRef } from "react";

function App(){
    const [screen,setScreen]=useState("home");
    const [connected,setConnected]=useState(false);
    const [playerName,setPlayerName]=useState("");
    const [roomId,setRoomId]=useState("");
    const [gameState,setGameState]=useState(null);
    const [error,setError]=useState(null);
    const ws=useRef(null);

    useEffect(()=>{
        ws.current=new WebSocket('ws://localhost:8080');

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
                    break;
                case "JOINED_ROOM":
                    setRoomId(data.roomId);
                    setGameState(data.gameState);
                    setScreen("lobby");
                    break;
                case "STATE_UPDATE":
                    setGameState(data.gameState);
                    if(data.gameState.phase!=="LOBBY" && screen==="lobby"){
                        setScreen("game");
                    }
                    break;
                case "ERROR":
                    setError(data.message);

            }
        }


        return ()=>ws.current.close();
    },[]);

    const sendMessage = (message)=>{
        if(ws.current && ws.current.readyState == WebSocket.OPEN){
            ws.current.send(JSON.stringify(message));
        }
    }

    let content;
    if(connected){
        //create separate files for each and replace l8r
        if(screen==="home"){
            content=<div>Home Screen</div>
        }
        else if(screen==="lobby"){
            content=<div>Lobby Screen</div>
        }
        else if(screen==="game"){
            content=<div>Game Screen</div>
        }
        else{
            content=<div>Error page</div>
        }
    }


    return(
        <div>
            {error && <div>Error : {error}</div>}
            <h1>Muushig</h1>
            {connected ? content : <p>Connecting to the server ...</p>}
        </div>
    )
}

export default App