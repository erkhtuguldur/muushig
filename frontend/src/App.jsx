import { useState, useEffect,useRef } from "react";

function App(){
    const [screen,setScreen]=useState("home");
    const [connected,setConnected]=useState(false);
    const [playerName,setPlayerName]=useState("");
    const [roomName,setRoomName]=useState("");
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
        }

        return ()=>ws.current.close();
    },[]);

    const sendMessage = (message)=>{
        if(ws.current && ws.current.readyState == WebSocket.OPEN){
            ws.current.send(JSON.stringify(message));
        }
    }

    return(
        <div>
            <h1>Muushig</h1>
            {connected ? <p>✓ Connected</p> : <p>Connecting...</p>}
        </div>
    )
}

export default App