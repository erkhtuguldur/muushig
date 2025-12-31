const SUITS = ['Hearts', 'Diamonds', 'Clubs', 'Spades'];
const RANKS = [
    { label: '7', value: 7 },
    { label: '8', value: 8 },
    { label: '9', value: 9 },
    { label: '10', value: 10 },
    { label: 'J', value: 11 },
    { label: 'Q', value: 12 },
    { label: 'K', value: 13 },
    { label: 'A', value: 14 }
];

function createDeck() {
    let deck = [];
    for (let suit of SUITS) {
        for (let rank of RANKS) {
            deck.push({ suit, ...rank });
        }
    }
    return deck;
}

function shuffle(deck) {
    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]]; 
    }
    return deck;
}

function deal(deck){
    const playerHands =[];
    for(let i=0;i<5;i++){
        const start=i*5;
        const end=start+5;
        const playerDeck=deck.slice(start,end);
        playerHands.push(playerDeck);
    }
    const revealedTrump=deck[25];
    const publicPile=deck.slice(26,deck.length-1);
    return dealtInfo ={
        playerHands,
        revealedTrump,
        publicPile
    }
}

export {createDeck as createDeck, shuffle as shuffleDeck, deal as dealDeck}