import { useState } from "react";


function HomeScreen({onCreateRoom,onJoinRoom}){
    const [name,setName]=useState("");
    const [roomId,setRoomId]=useState("");
    const [mode,setMode]=useState(null);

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
        
        content=<div>   
                    <button onClick={()=>setMode(null)}>Back</button>
                    <input type="text" name="nameInput" id="nameInput" value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" maxLength={20}/>  
                    <button onClick={()=>onCreateRoom(name)}>Create</button>
                </div> 
    }
    else if(mode==="join"){
        content=<div>
                    <button onClick={()=>setMode(null)}>Back</button>
                    <input type="text" name="nameInput" id="nameInput" value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" maxLength={20}/>
                    <input type="text" name="roomIdInput" id="roomIdInput" value={roomId} onChange={(e) => setRoomId(e.target.value)} placeholder="Room Id"/>  
                    <button onClick={()=>onJoinRoom(name,roomId)}>Join </button>
                </div>
    }
    else {
        content=null;
    }

    return (
        <div>
            <h2>Home</h2>
            {content}
        </div>
        
    )
}

export default HomeScreen;