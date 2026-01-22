# Muushig - Multiplayer Card Game

**[Play Live Demo](https://muushig-app.netlify.app/)**

Real-time multiplayer implementation of the traditional Mongolian card game Muushig. Built with WebSocket for instant synchronization across all players.


## Features

- **Real-time Multiplayer** - 2-5 players per game room
- **Room-based Matchmaking** - Create or join rooms with shareable codes
- **Full Game Logic** - Bidding, card swapping, dealer swap, and trick-taking phases

## Tech Stack

**Frontend:** React, WebSocket Client, CSS3, Vite  
**Backend:** Node.js, WebSocket (ws), Express  

## How to Play

1. **Create or Join** - Start a new room or join with a room code
2. **Wait for Players** - Need 2-5 players to start
3. **Bid Phase** - Decide if you're playing this round (minimum 2 players must play)
4. **Swap Cards** - Exchange unwanted cards with the deck
5. **Play Tricks** - Follow suit or play trump to win tricks
6. **Score Points** - Earn points for tricks won, -5 for winning zero tricks
7. **First to 15 Wins!**

## Project Structure

```
muushig/
├── backend/
│   ├── app.js              # WebSocket server
│   ├── roomManager.js      # Room & player management
│   └── logic/
│       ├── engine.js       # Core game logic
│       ├── deck.js         # Card utilities
│       └── evaluator.js    # Trick winner evaluation
├── frontend/
│   └── src/
│       ├── App.jsx         # WebSocket client & routing
│       └── components/
│           ├── HomeScreen.jsx
│           ├── Lobby.jsx
│           └── GameTable.jsx
```


##  Future Improvements

- Card images instead of text symbols
- Sound effects and animations
- Game statistics and history
- Public rooms list

##  License

MIT

