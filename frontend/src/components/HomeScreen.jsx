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
        content=<div className="homeActions" aria-label="Room actions">
                    <button className="primaryActionButton" onClick={()=>setMode("create")}>
                        Create a room
                    </button>
                    <button className="secondaryActionButton" onClick={()=>setMode("join")}>
                        Join a room
                    </button>
                </div>;
    }
    else if(mode==="create"){
        
        content=<form onSubmit={handleCreateSubmit} className="formContainer">
                    <button type="button" className="backButton" onClick={()=>setMode(null)}>Back</button>
                    <label htmlFor="createName">Your name</label>
                    <input id="createName" type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your name" maxLength={20} required/>  
                    <button type="submit">Create</button>
                </form>
    }
    else if(mode==="join"){
        content=<form onSubmit={handleJoinSubmit} className="formContainer">
                    <button type="button" className="backButton" onClick={()=>setMode(null)}>Back</button>
                    <label htmlFor="joinName">Your name</label>
                    <input id="joinName" type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your name" maxLength={20} required/>
                    <label htmlFor="joinRoom">Room ID</label>
                    <input id="joinRoom" type="text" value={roomId} onChange={(e) => setRoomId(e.target.value)} placeholder="Enter room ID" required/>  
                    <button type="submit">Join</button>
                </form>
    }
    else {
        content=null;
    }

    return (
        <div className="homeContainer">
            <main className="homeShell">
                <section className="heroSection" aria-labelledby="homeTitle">
                    <div className="heroCopy">
                        <p className="eyebrow">Real-time card game</p>
                        <h1 id="homeTitle">Muushig</h1>
                        <p className="heroSubtitle">
                            Create a private table, invite friends, then bid, swap, and win tricks together in live multiplayer rounds.
                        </p>
                        <div className="featureLine" aria-label="Game details">
                            <span>2-5 players</span>
                            <span>Private rooms</span>
                            <span>Live turns</span>
                        </div>
                    </div>

                    <div className="tablePreview" aria-hidden="true">
                        <div className="feltOval">
                            <div className="decorCard cardOne">
                                <span>A</span>
                                <span>♥</span>
                            </div>
                            <div className="decorCard cardTwo">
                                <span>10</span>
                                <span>♠</span>
                            </div>
                            <div className="decorCard cardThree">
                                <span>K</span>
                                <span>♦</span>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="playPanel" aria-label="Start playing">
                    <div className="panelHeader">
                        <h2>{mode ? (mode === "create" ? "Create your room" : "Join a room") : "Start a table"}</h2>
                        <p>First to 15 points wins. Zero tricks costs 5.</p>
                    </div>
                    {content}
                </section>

                <section className="infoGrid" aria-label="How it works">
                    <article>
                        <h3>Create a room</h3>
                        <p>Start a private table and become the host.</p>
                    </article>
                    <article>
                        <h3>Invite friends</h3>
                        <p>Share the room code with 2 to 5 players.</p>
                    </article>
                    <article>
                        <h3>Bid, swap, win tricks</h3>
                        <p>Choose your round, improve your hand, and chase points.</p>
                    </article>
                </section>
            </main>
        </div>
        
    )
}

export default HomeScreen;
