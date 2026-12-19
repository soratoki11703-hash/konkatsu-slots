// Refit outcome shares after changing growth/choice rules. Never changes the reference game.
import {writeFile} from 'node:fs/promises';
import {createLife,spin,choose,GAMES} from '../public/js/love/engine.js';
import {WEALTH_ENDINGS,OUTCOME_MODEL,outcomeLogits} from '../public/js/love/wealth-endings.js?v=20261206-28';
const n=30000,states=[];
for(let seed=100001;seed<100001+n;seed++){
 const s=createLife('wealth',{seed});while(s.step<GAMES.wealth.ages.length){spin(s);if(s.pending)choose(s,s.random()<.5?0:1);}states.push(s);
}
OUTCOME_MODEL.mean=Array.from({length:6},(_,i)=>states.reduce((a,s)=>a+s.values[i],0)/n);
OUTCOME_MODEL.sd=OUTCOME_MODEL.mean.map((m,i)=>Math.sqrt(states.reduce((a,s)=>a+(s.values[i]-m)**2,0)/n));
OUTCOME_MODEL.osd=Math.sqrt(states.reduce((sum,s)=>sum+(s.values.reduce((a,v,i)=>a+(v-OUTCOME_MODEL.mean[i])/OUTCOME_MODEL.sd[i],0)/6)**2,0)/n);
OUTCOME_MODEL.b=WEALTH_ENDINGS.map(()=>0);
const prepared=states.map(s=>({w:outcomeLogits(s).map(Math.exp),f:s.freezeHit,k:s.relationshipChoice==='keep'?WEALTH_ENDINGS.findIndex(e=>e.id===s.partnerOffer):-1}));
let error=Infinity;
for(let iter=0;iter<250;iter++){
 const actual=WEALTH_ENDINGS.map(()=>0),boost=OUTCOME_MODEL.b.map(Math.exp);
 for(const s of prepared){if(s.f){actual[0]++;continue;}let sum=0;const weights=s.w.map((v,i)=>{const w=v*boost[i];sum+=w;return w;});for(let i=0;i<weights.length;i++)actual[i]+=weights[i]/sum*(s.k>=0?.58:1)+(i===s.k?.42:0);}
 error=Math.max(...actual.map((v,i)=>Math.abs(v/n-WEALTH_ENDINGS[i].share/100)));
 if(error<.000001)break;
 OUTCOME_MODEL.b=OUTCOME_MODEL.b.map((v,i)=>v+.8*Math.log((WEALTH_ENDINGS[i].share/100)/(actual[i]/n)));
}
const path=new URL('../public/js/love/wealth-model.js',import.meta.url);
await writeFile(path,'// Calibrated: 30,000 seeded lives, 50/50 decisions. See tools/calibrate-wealth.mjs.\nexport const OUTCOME_MODEL='+JSON.stringify(OUTCOME_MODEL)+';\n');
console.log(JSON.stringify({lives:n,maxPercentagePointError:error*100,model:path.pathname}));
