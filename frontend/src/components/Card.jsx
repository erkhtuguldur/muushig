import './Card.css';

function getSuitSymbol(suit){
    switch(suit){
        case "Hearts":
            return "♥";
        case "Diamonds":
            return "♦";
        case "Clubs":
            return "♣";
        case "Spades":
            return "♠";
        default:
            return "?";
    }
}

function Card({card, faceDown, selected, onClick, className=""}){
    if(faceDown){
        return (
            <div
                className={`card cardHidden ${className}`.trim()}
                aria-label="Face-down card"
                role="img"
            >
                <div className="cardBackPattern" />
            </div>
        )
    }

    const suitSymbol=getSuitSymbol(card.suit);
    const isRed=card.suit==="Hearts" || card.suit==="Diamonds";
    const isInteractive=Boolean(onClick);
    const cardClasses=[
        "card",
        "cardFace",
        selected ? "selected" : "",
        isRed ? "redSuit" : "blackSuit",
        isInteractive ? "interactive" : "",
        className
    ].filter(Boolean).join(" ");

    return (
        <div
            className={cardClasses}
            onClick={onClick}
            role={isInteractive ? "button" : "img"}
            tabIndex={isInteractive ? 0 : undefined}
            aria-label={`${card.label} of ${card.suit}`}
            onKeyDown={(event)=>{
                if(isInteractive && (event.key==="Enter" || event.key===" ")){
                    event.preventDefault();
                    onClick();
                }
            }}
        >
            <div className="cardCorner topCorner">
                <span>{card.label}</span>
                <span>{suitSymbol}</span>
            </div>
            <div className="cardSuit">{suitSymbol}</div>
            <div className="cardCorner bottomCorner">
                <span>{card.label}</span>
                <span>{suitSymbol}</span>
            </div>
        </div>
    )

}

export default Card
