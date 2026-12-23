const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const {DatabaseSync}=require('node:sqlite');

let now=100000, serial=0, scheduled=new Map();
const later=(fn,ms=0)=>{const id=++serial;scheduled.set(id,{at:now+ms,fn});return id};
const clock=class extends Date{static now(){return now}};
const db=new DatabaseSync(':memory:');
for(const file of fs.readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort())db.exec(fs.readFileSync('drizzle/'+file,'utf8'));
const binding={
  prepare(sql){let args=[];return {
    bind(...values){args=values;return this},
    first(){return db.prepare(sql).get(...args)||null},
    run(){return {meta:{changes:db.prepare(sql).run(...args).changes}}},
    all(){return {results:db.prepare(sql).all(...args)}}
  }},
  batch(statements){db.exec('BEGIN');try{const result=statements.map(s=>s.all());db.exec('COMMIT');return result}catch(e){db.exec('ROLLBACK');throw e}}
};
const server=vm.createContext({Response,crypto,Date:clock});
vm.runInContext(fs.readFileSync('server/api.mjs','utf8')+';globalThis.api=rooms;',server);
const sleep=ms=>new Promise(resolve=>later(resolve,ms));
const flush=()=>new Promise(resolve=>setImmediate(resolve));
async function advance(ms){
  const end=now+ms;
  while(true){
    await flush();
    let next;
    for(const [id,event] of scheduled)if(event.at<=end&&(!next||event.at<next[1].at))next=[id,event];
    if(!next)break;
    now=next[1].at;scheduled.delete(next[0]);next[1].fn();
  }
  now=end;await flush();
}
function client(name,latency){
  const nodes=new Map(),events={},classes=new Set(),errors=[];
  const graphics=new Proxy({},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
  function el(id){if(!nodes.has(id))nodes.set(id,{hidden:false,value:0,max:160,style:{setProperty(){}},classList:{toggle(){},contains(){return false}},setAttribute(){},getContext:()=>graphics,addEventListener(){},blur(){},click(){}});return nodes.get(id)}
  const c={console,crypto,AbortSignal,Date:clock,performance:{now:()=>now},
    setTimeout:later,clearTimeout:id=>scheduled.delete(id),
    requestAnimationFrame:fn=>later(()=>fn(now),1000/60),cancelAnimationFrame:id=>scheduled.delete(id),
    addEventListener:(type,fn)=>(events[type]??=[]).push(fn),queueMicrotask,
    document:{getElementById:el,querySelector:el,querySelectorAll:()=>[],body:{classList:{add:x=>classes.add(x),remove:x=>classes.delete(x),contains:x=>classes.has(x)}},documentElement:{style:{setProperty(){}}}},
    el,selected:0,opponent:1,playing:false,training:false,
    fighters:Array.from({length:8},(_,i)=>['fighter'+i]),fighterColors:Array(8).fill('#fff'),
    drawPortrait(){},drawStage(){},drawDojo(){},drawFighter(){},
    updateMeters(){},updateHUD(){},finishFight:won=>{c.result=won;c.playing=false},
    ArcadeMenu:{select:(...args)=>{c.selection=args;c.view='select'},hide:()=>c.view='fight',home:()=>c.view='home',searching:()=>c.view='searching',lobby:()=>c.view='lobby',error:s=>errors.push(s)},
    fetch:async(url,options)=>{
      await sleep(latency);
      const response=await server.api(new Request('https://game.test'+url,options),{DB:binding});
      await sleep(latency);return response;
    }
  };
  c.window=c;c.navigator={sendBeacon(){}};
  c.choose=(id,other=(id+1)%8)=>{c.selected=id;c.opponent=other;c.demoFight(id,other)};
  vm.createContext(c);
  const engine=fs.readFileSync('dist/engine.js','utf8').replace(/\}\)\(\);\s*$/,'window.inspectFight=()=>({scene,round,fighters,wins,inputSeq,frameSeq,netRole});})();');
  vm.runInContext(engine,c);
  vm.runInContext(fs.readFileSync('dist/online.js','utf8').replace(/\}\)\(\);\s*$/,'window.inspectConnection=()=>({room,epoch,pending});window.testWire=wire;})();'),c);
  c.key=(code,down=true)=>{for(const fn of events[down?'keydown':'keyup']||[])fn({code,key:code,preventDefault(){},repeat:false})};
  c.errors=errors;c.name=name;return c;
}
async function match(a,b,ids=[0,7]){
 a.arcadeAction('quick');b.arcadeAction('quick');await advance(3500);
 assert.equal(a.view,'select');assert.equal(b.view,'select');
 a.arcadeAction('pick',ids[0]);b.arcadeAction('pick',ids[1]);await advance(500);
 a.arcadeAction('lock');b.arcadeAction('lock');
 a.arcadeAction('pick',(ids[0]+1)%8);b.arcadeAction('pick',(ids[1]+1)%8);
 assert(a.selection[2]&&b.selection[2],'confirmed choices stay locked');
 await advance(3500);
 assert.equal(a.view,'fight');assert.equal(b.view,'fight');
 const host=a.inspectFight().netRole==='host'?a:b,guest=host===a?b:a;
 assert.deepEqual(Array.from(host.inspectFight().fighters,f=>f.id),Array.from(guest.inspectFight().fighters,f=>f.id));
 return {host,guest};
}
(async()=>{
 for(const [latency,direct] of [[20,false],[100,false],[220,false],[100,true]]){
  const a=client('A',latency),b=client('B',latency);
  const {host,guest}=await match(a,b);
  const connections=[];
  if(direct){
   for(const label of ['fight','frames']){
    const left={label,readyState:'open',bufferedAmount:0,close(){this.readyState='closed'}};
    const right={...left};let sent=0;
    function transmit(other,message){
     if(label==='frames'&&++sent%4===0)return;
     later(()=>{if(other.readyState==='open')other.onmessage({data:message})},label==='frames'&&sent%3===0?120:25);
    }
    left.send=message=>transmit(right,message);right.send=message=>transmit(left,message);
    host.testWire(left,host.inspectConnection().epoch);guest.testWire(right,guest.inspectConnection().epoch);
    connections.push(left,right);
   }
  }
  const start=host.inspectFight().fighters[1].x;
  guest.key('ArrowRight');await advance(550);guest.key('ArrowRight',false);await advance(1800);
  assert(host.inspectFight().fighters[1].x<start);
  const stopped=host.inspectFight().fighters[1].x;await advance(700);
  assert.equal(host.inspectFight().fighters[1].x,stopped);
  // Bring fighters into range so both attack entry points exercise real hit rules.
  const live=host.inspectFight().fighters;live[0].x=300;live[1].x=332;
  guest.key('KeyW');await advance(60);guest.key('KeyW',false);await advance(1800);
  assert(live[0].hp<live[0].maxHP,'guest attack reaches host');
  assert.equal(guest.inspectFight().fighters[0].hp,live[0].hp);
  live[0].x=300;live[1].x=332;
  host.key('KeyQ');await advance(60);host.key('KeyQ',false);await advance(1700);
  assert(live[1].hp<live[1].maxHP,'host attack reaches guest');
  if(direct){connections.forEach(c=>c.close());await advance(2000);}
  for(let round=1;round<=2;round++){host.inspectFight().fighters[1].hp=0;await advance(4000)}
  assert.equal(host.result,true);assert.equal(guest.result,false);
  a.arcadeAction('leave');b.arcadeAction('leave');await advance(1200);
  assert.equal(a.view,'home');assert.equal(b.view,'home');
  assert(!a.errors.length&&!b.errors.length,JSON.stringify([a.errors,b.errors]));
  console.log((direct?'Direct, 25% snapshot loss/reordering, then relay ':'Relay ')+latency+'ms one-way: pairing, picks, movement/release, both attacks, rounds and result passed');
 }
 const a=client('cancel',150),b=client('wait',150);
 a.arcadeAction('quick');await advance(100);a.arcadeAction('leave');await advance(1000);
 b.arcadeAction('quick');await advance(1500);assert.equal(a.view,'home');assert.equal(b.view,'searching');
 b.arcadeAction('leave');await advance(500);
 console.log('Cancel during pending request passed');
 const x=client('disconnect A',100),y=client('disconnect B',100);
 await match(x,y);x.arcadeAction('leave');await advance(2000);
 assert.equal(y.view,'home');assert.equal(y.errors.length,1);
 console.log('Peer departure exits battle and reports disconnect');
 const animation=client('animation',20);animation.startNetFight(0,1,false);
 const state=JSON.parse(JSON.stringify(animation.inspectFight().fighters));
 state[0].move={style:0,slot:0,total:1,wind:.1,elapsed:.2};
 const snapshot={seq:1,state,round:1,clock:60,wins:[0,0],shake:0,accents:[],note:''};
 animation.receiveNetFrame(snapshot);await advance(50);
 const prior=animation.inspectFight().fighters[0].move.elapsed;
 const next=JSON.parse(JSON.stringify(snapshot));next.seq=2;next.state[0].move.elapsed=.4;
 animation.receiveNetFrame(next);
 assert.equal(animation.inspectFight().fighters[0].move.elapsed,prior);
 await advance(20);
 assert(animation.inspectFight().fighters[0].move.elapsed>=prior);
 assert(animation.inspectFight().fighters[0].move.elapsed<=.4);
 animation.receiveNetFrame(snapshot);assert.equal(animation.inspectFight().frameSeq,2);
 animation.stopFight();
 console.log('Attack animation advances from displayed pose; late snapshots ignored');


})().catch(e=>{console.error(e);process.exitCode=1});
