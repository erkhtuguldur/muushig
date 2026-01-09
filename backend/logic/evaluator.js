

function getWinningCard(table, trumpSuit, leadSuit){
    let sortedTable=table.slice(0);
    sortedTable.sort(function(a,b){
        return b.card.value-a.card.value;
    });
    let possibleWinner={ card:{suit:null,label: '0', value: 0},playerIndex:null };
    for(let entry of sortedTable){
        if(entry.card.suit==trumpSuit){
            return entry;
        }
        if(entry.card.suit==leadSuit && entry.card.value>possibleWinner.card.value){
            possibleWinner=entry;
        }

    }
    return possibleWinner;
}

// console.log(getWinningCard([
//     { card:{suit:'Hearts',label: '8', value: 8},playerIndex:0 },
//     { card:{ suit:'Diamonds',label: 'A', value: 14 },playerIndex:2 },
//     { card:{ suit:'Hearts',label: '7', value: 7 },playerIndex:3 },
//     // ,{ suit:'Diamonds',label: 'J', value: 11 },
//     // { suit:'Hearts',label: '7', value: 7 }
// ],'Diamonds','Hearts'))

export {getWinningCard};