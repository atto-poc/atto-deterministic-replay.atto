// Independent finite reference model; not compiler/runtime evidence.
function replay(){
  // A complete three-event trace, not an arbitrary prefix; integer-only wire domain.
  const alphabet=[[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]];
  function run(events,mutant=false){
    if(!Array.isArray(events)||events.length!==3)return null;
    const counters=[0,0,0];let tick=-1;
    for(let i=0;i<events.length;i++){
      const e=events[i];
      if(!e||typeof e!=="object"||!["seq","actor","delta","tick","witness"].every(k=>Number.isSafeInteger(e[k]))||e.seq!==i||e.actor<0||e.actor>=3||Math.abs(e.delta)!==1||e.tick<0||e.tick<tick)return null;
      counters[e.actor]+=e.delta;tick=e.tick;
      if(!mutant&&counters[e.actor]!==e.witness)return null;
    }
    return counters;
  }
  let complete=0,negative=0,mutants=0;
  for(const a of alphabet)for(const b of alphabet)for(const c of alphabet){
    const data=[a,b,c],counters=[0,0,0];
    const events=data.map(([actor,delta],seq)=>({actor,delta,seq,tick:Math.floor(seq/2),witness:(counters[actor]+=delta)}));
    const expected=[0,1,2].map(actor=>data.filter(x=>x[0]===actor).reduce((s,x)=>s+x[1],0));
    if(JSON.stringify(run(events))!==JSON.stringify(expected))throw Error("divergence");
    complete++;
    const malformed=[[],events.slice(0,2),[...events,events[2]],null,[events[0],null,events[2]], [events[0],events[2],events[1]]];
    for(const patch of [{seq:0},{actor:3},{actor:0.5},{delta:0},{delta:"1"},{tick:-2},{tick:NaN},{tick:0.5},{tick:undefined},{witness:99}]){
      const altered=events.map(e=>({...e}));Object.assign(altered[1],patch);malformed.push(altered);
      if(patch.witness===99&&run(altered,true)!==null)mutants++;
    }
    for(const bad of malformed){if(run(bad)!==null)throw Error("accepted malformed complete trace");negative++;}
  }
  if(complete!==216||negative!==3456||mutants!==216)throw Error("coverage");
  return {complete,negative,mutants};
}
console.log(JSON.stringify(replay()));
