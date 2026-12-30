// End-to-end session sweep. The only inputs are legal plunger strength, two flippers and tilt-limited nudges.
// No injected switch events, synthetic achievements, altered boards or forced mission order.
import {session} from '../../public/games/first-responder-pinball/game.js';
import {schedule,achievements,missions,tables,random,rank,record,restore,unlocked} from '../../public/games/first-responder-pinball/rules.js';
import {createHash} from 'node:crypto';
import {writeFileSync,readFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
const hashes=Object.fromEntries(['game','rules','physics','art'].map(key=>[key,createHash('sha256').update(readFileSync(new URL('../../public/games/first-responder-pinball/'+key+'.js',import.meta.url))).digest('hex')]));
const audio={fx(){},say(){},music(){},rolling(){}};
const modes=[null,'day','week','month'];
const calendar=schedule(new Date('2026-12-30T07:00:00Z'));
let career=restore(),report={hashes,seed:3935,tests:0,starts:0,launches:0,steps:0,clear:0,nudges:0,tilts:0,attempts:[],tables:[],unlocked:[],rank:""};
const max=Number(process.argv[2]||200),suffix=process.argv[3]||'';
function write() {
 report.unlocked=Array.from({length:6},(_,n)=>unlocked(career,n));
 report.rank=rank(achievements.filter(a=>career[a.t][a.key]>=a.goal).length);
 report.clear=career.reduce((t,c)=>t+c.unique,0);
 report.badges=achievements.filter(a=>career[a.t][a.key]>=a.goal).length;
 if(suffix)writeFileSync('sweep'+suffix+'.json',JSON.stringify(report,null,2));
}
for(let table=0;table<4;table++){
 const row={name:tables[table][0],games:0,launches:0,frames:0,peak:0,events:{},first:{},missing:[],missingBadges:[],career:null};
 report.tables.push(row);
 const rng=random(report.seed+table*24);
 for(let q=0;q<max;q++){
   const mode=modes[q%4];
   const seed=mode?calendar[mode]*39+table:Math.floor(4294967295*rng());
   // First 10 games test fixed challenges repeatedly. Continue with normal random seeds
   // as the calendar deliberately keeps the same order for fairness.
   const type=q<10?mode:null,actualSeed=q<10?seed:Math.floor(4294967295*rng());
   const g=session({table,seed:actualSeed,count:1,slope:6.5,calendar,audio,onTurn(){},onEnd(){}});
   report.starts++;
   let left=0,right=0,frames=0,shots=0,n=0;
   const y=737+(q*17)%43;
   let last=-500;
   for(;frames<45000&&!g.done;frames++){
     const m=g.machine;
     if(m.ready){m.launch(.06+.94*rng());shots++}
     if(frames<12000)for(const b of m.balls){
       if(b.vy>0&&b.y>y&&b.y<821&&b.x>114&&b.x<386){
         if(b.x<250&&left<=-5)left=7;
         if(b.x>=250&&right<=-5)right=7;
       }
       if(frames-last>155&&b.y>695&&b.y<798&&b.x>220&&b.x<280&&b.vy>0&&q%3) {
         last=frames;g.nudge(b.x>250?.95:-.95,-.75);report.nudges++;
       }
     }
     g.advance(1/60,{left:left-->0,right:right-->0,pull:false});
     if(!Number.isSafeInteger(g.p.score))throw Error('Invalid score');
     if(g.machine.balls.length>row.peak)row.peak=g.machine.balls.length;
     while(g.p.cleared.length>n){
       const id=g.p.cleared[n++];
       if(!row.first[id])row.first[id]={game:q,seed:actualSeed,tick:frames,ball:g.p.ball};
     }
   }
   assert.equal(g.done,true,'Game did not finish '+table+' '+q);
   record(career,table,g.p,calendar,type);
   const back=restore(JSON.stringify(career));
   assert.deepEqual(back,career,'Storage roundtrip');
   career=back;
   report.steps+=frames;row.frames+=frames;row.launches+=shots;row.games++;report.tests++;report.launches+=shots;
   row.missing=missions[table].filter(m=>!row.first[m.id]).map(m=>m.name);
   row.missingBadges=achievements.filter(a=>a.t===table&&career[table][a.key]<a.goal).map(a=>a.name);
   row.career=career[table];
   if(q%10===0)write();
   if(!row.missing.length&&!row.missingBadges.length)break;
 }
 console.log(row.name,row.games,row.launches,row.peak,row.missing,row.missingBadges);write();
}
console.log('Completed',report.tests,'games,',report.launches,'launches,',report.clear,'missions,',report.badges,'badges');
