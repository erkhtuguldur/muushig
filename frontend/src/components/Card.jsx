import './Card.css';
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
    const isRed=card.suit==="Hearts" ||card.suit==="Diamonds";
    return (
        <div className={`card ${selected ? "selected":""}`} onClick={onClick}>
            <span>{card.label}</span>
            <span style={{color:isRed?"red":"black"}}>{getSuitSymbol(card.suit)}</span>
        </div>
    )

}

export default Card