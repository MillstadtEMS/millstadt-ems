import {throwBall,validThrow} from './physics.js';

// Exchange throws, never totals. Both devices derive the score independently.
// A single ordered data channel also preserves the rematch handshake.
export class Match {
  constructor(mode='solo',seat=0,round=1) {
    this.mode=mode;
    this.seat=seat;
    this.round=round;
    this.count=0;
    this.totals=[0,0];
    this.cards=[[],[]];
    this.votes=[false,false];
  }
  get capacity(){return this.mode==='solo'?9:18}
  get index(){return Math.floor(this.count*9/this.capacity)}
  get turn(){return this.mode==='solo'?0:(this.count+this.round-1)%2}
  get mine(){return this.mode!=='wifi'||this.seat===this.turn}
  get done(){return this.count>=this.capacity}
  get agreed(){return this.votes.every(Boolean)}
  packet(shot) {
    return {round:this.round,n:this.count,shot};
  }
  accepts(packet,remote) {
    return packet && !this.done && this.mine!==remote && packet.round===this.round &&
      packet.n===this.count && validThrow(packet.shot);
  }
  roll(packet,remote=false) {
    if(!this.accepts(packet,remote)) return null;
    const flight=throwBall(packet.shot);
    this.cards[this.turn].push(flight.score);
    this.totals[this.turn]+=flight.score;
    this.count++;
    return flight;
  }
  replay(packet,remote=false) {
    if(this.done && this.mode==='wifi' && packet?.again===this.round)
      this.votes[remote?1-this.seat:this.seat]=true;
    return this.agreed;
  }
}
