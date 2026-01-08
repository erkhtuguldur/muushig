class Player {
    constructor(name, socketId, index,id){
        this.name=name;
        this.socketId=socketId;
        this.score=0;
        this.index=index;
        this.id=id;
        this.status=null;
        this.tricksWon=0;
        this.hand=[];
        this.isIn=null;
    }
    updateScore(pointsScored){
        this.score=this.score+pointsScored;
    }

}

export {Player}