function Card({card, faceDown, selected, onClick}){
    if(faceDown){
        return <div className="card cardHidden"></div>
    }

    function getSuitSymbol(suit){
        let symbol;
        switch(suit){
            case "Hearts":
                symbol="♥";
                break;
            case "Diamonds":
                symbol="♦";
                break;
            case "Clubs":
                symbol="♣";
                break;
            case "Spades":
                symbol="♠";
                break;
            default:
                symbol="?";
                break;
        }
        return symbol;
    }

    return (
        <div className={`card ${selected ? "selected":""}`} onClick={onClick}>
            <span>{card.value}</span>
            <span>{getSuitSymbol(card.suit)}</span>
        </div>
    )

}

export default Card