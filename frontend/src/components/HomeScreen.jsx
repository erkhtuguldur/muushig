import { useState } from "react";
import "./HomeScreen.css"

function HomeScreen({onCreateRoom,onJoinRoom}){
    const [name,setName]=useState("");
    const [roomId,setRoomId]=useState("");
    const [mode,setMode]=useState(null);

    function handleCreateSubmit(e){
        e.preventDefault();
        if(name.trim().length>0){
            onCreateRoom(name.trim());
        }
    }

    function handleJoinSubmit(e){
        e.preventDefault();
        if(name.trim().length>0 && roomId.trim().length>0){
            onJoinRoom(name.trim(), roomId.trim());
        }
    }

    let content;
    if(!mode){
        content=<div id="buttonsContainer">
                    <button id="createRoomButton" onClick={()=>setMode("create")}>
                        Create a room
                    </button>
                    <button id="joinRoomButton" onClick={()=>setMode("join")}>
                        Join a room
                    </button>
                </div>;
    }
    else if(mode==="create"){
        
        content=<form onSubmit={handleCreateSubmit} className="formContainer">
                    <button type="button" className="backButton" onClick={()=>setMode(null)}>Back</button>
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your name" maxLength={20} required/>  
                    <button type="submit">Create</button>
                </form>
    }
    else if(mode==="join"){
        content=<form onSubmit={handleJoinSubmit} className="formContainer">
                    <button type="button" className="backButton" onClick={()=>setMode(null)}>Back</button>
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your name" maxLength={20} required/>
                    <input type="text" value={roomId} onChange={(e) => setRoomId(e.target.value)} placeholder="Enter room ID" required/>  
                    <button type="submit">Join</button>
                </form>
    }
    else {
        content=null;
    }

    return (
        <div className="homeContainer">
            <h2>Home</h2>
            {content}
        </div>
        
    )
}

export default HomeScreen;