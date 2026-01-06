class Player {
    constructor(name, socketId, index,id,status){
        this.name=name;
        this.socketId=socketId;
        this.score=0;
        this.index=index;
        this.id=id;
        this.status=null;
    }
    updateScore(pointsScored){
        this.score=this.score+pointsScored;
    }

}