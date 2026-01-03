

function getWinningCard(table, trumpSuit, leadSuit){
    let sortedTable=table.slice(0);
    sortedTable.sort(function(a,b){
        return b.value-a.value;
    });
    let possibleWinner=table[0];
    for(let card of sortedTable){
        if(card.suit==trumpSuit){
            return card;
        }
        if(card.suit==leadSuit && card.value>possibleWinner.value){
            possibleWinner=card;
        }

    }
    return possibleWinner;
}

// console.log(getWinningCard([
//     { suit:'Diamonds',label: 'A', value: 14 },
//     { suit:'Spades',label: 'A', value: 14 },
//     { suit:'Spades',label: 'K', value: 13 },
//     { suit:'Diamonds',label: 'J', value: 11 },
//     { suit:'Hearts',label: '7', value: 7 }
// ],'Hearts','Diamonds'))
