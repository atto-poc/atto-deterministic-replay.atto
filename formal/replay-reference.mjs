// Independent bounded reference model; not compiled Atto or runtime evidence.
function replay(){
  const alphabet=[[-1,-1],[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]];
  function run(events,mutant=false){
    const counters=[0,0,0];let tick=-1;
    for(let i=0;i<events.length;i++){
      const e=events[i];
      if(e.seq!==i||e.actor<0||e.actor>=3||Math.abs(e.delta)!==1||e.tick<tick)return null;
      counters[e.actor]+=e.delta;tick=e.tick;
      if(!mutant&&counters[e.actor]!==e.witness)return null;
    }
    return counters;
  }
  let complete=0,negative=0;let caught=false;
  for(const a of alphabet.slice(1))for(const b of alphabet.slice(1))for(const c of alphabet.slice(1)){
    const data=[a,b,c],counters=[0,0,0];
    const events=data.map(([actor,delta],seq)=>({actor,delta,seq,tick:Math.floor(seq/2),witness:(counters[actor]+=delta)}));
    const actual=run(events);
    const expected=[0,1,2].map(actor=>data.filter(a=>a[0]===actor).reduce((s,a)=>s+a[1],0));
    if(JSON.stringify(actual)!==JSON.stringify(expected))throw Error("divergence");
    complete++;
    for(const patch of [{seq:0},{actor:3},{delta:0},{tick:-2},{witness:99}]){
      const altered=events.map(e=>({...e}));Object.assign(altered[1],patch);
      if(run(altered)!==null)throw Error("accepted corrupted event");
      if(patch.witness===99&&run(altered,true)!==null)caught=true;
      negative++;
    }
  }
  if(!caught)throw Error("mutant not distinguished");
  return {complete,negative,mutantDetected:caught};
}
console.log(JSON.stringify(replay()));
