class Player {
    constructor(name, socketId, index,id,isIn){
        this.name=name;
        this.socketId=socketId;
        this.score=0;
        this.index=index;
        this.id=id;
        this.isIn=null;
    }
    updateScore(pointsScored){
        this.score=this.score+pointsScored;
    }

}