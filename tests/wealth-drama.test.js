import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createLife,spin,choose,eventFor,finishWealth,outcomeProbabilities,WEALTH_ENDINGS} from '../public/js/love/engine.js';
import {planWealthDrama,WEALTH_DRAMAS,wealthDramaEvent,dramaProbability,dramaImage} from '../public/js/love/wealth-drama.js';
const prepared=id=>({...createLife('wealth',{seed:7}),step:11,pending:true,partnerOffer:'office',relationshipChoice:'keep',dramaId:id,values:[60,60,60,60,60,60]});
test('drama only schedules for a continuing partner, and all four types occur during adult lives',()=>{
 const seen=new Set();let count=0;
 for(let seed=1;seed<=2000;seed++){const s=createLife('wealth',{seed});while(s.step<12){spin(s);if(s.pending&&eventFor(s)?.kind==='drama'){seen.add(s.dramaId);assert.equal(s.step,11);assert.equal(s.partnerOffer!==null,true);assert.equal(s.relationshipChoice,'keep');count++;}if(s.pending)choose(s,0);}}
 assert.equal(seen.size,4);assert.ok(count>0);
 for(const fields of [{partnerOffer:null},{relationshipChoice:'bye'},{freezeHit:true}])assert.equal(planWealthDrama({...prepared('parents'),...fields}),null);
});
test('a stolen partner cannot regain the keep bonus and the event cannot be applied twice',()=>{
 const s=prepared('stolen'),i=WEALTH_ENDINGS.findIndex(e=>e.id==='office');assert.ok(outcomeProbabilities(s)[i]>=.42);
 const r=choose(s,0);assert.equal(r.continued,false);assert.equal(s.relationshipStatus,'lost');assert.equal(s.relationshipChoice,'bye');assert.ok(outcomeProbabilities(s)[i]<.42);assert.equal(s.history.length,1);assert.equal(choose(s,0),null);assert.ok(eventFor(s)===null);
});
test('repair can succeed or fail while voluntary separation never rolls a repair lottery',()=>{
 for(const id of ['cheated','parents','rival']){
  for(const [roll,success] of [[0,true],[.999,false]]){const s=prepared(id);s.dramaRandom=()=>roll;const r=choose(s,0);assert.equal(r.continued,success);assert.equal(s.relationshipChoice,success?'keep':'bye');assert.ok(r.p>0&&r.p<1);assert.ok(s.values.every(v=>v<=100));}
  const s=prepared(id);s.dramaRandom=()=>{throw new Error('Should not draw');};const r=choose(s,1);assert.equal(r.p,1);assert.equal(s.relationshipChoice,'bye');assert.equal(s.relationshipStatus,'separated');
 }
});
test('repair chance follows post-choice growth, gender text follows the protagonist, and later freeze still wins',()=>{
 const s=prepared('parents'),before=dramaProbability(s,wealthDramaEvent(s));s.dramaRandom=()=>0;const r=choose(s,0);assert.ok(r.p>before);
 const male=wealthDramaEvent(prepared('stolen')),female=wealthDramaEvent({...prepared('stolen'),gender:'female'});assert.ok(male.text.includes('男性'));assert.ok(female.text.includes('女性'));
 const frozen=prepared('stolen');choose(frozen,0);spin(frozen,'freeze');finishWealth(frozen);assert.equal(frozen.endingId,'actress');
});
test('all drama and next-life choices have packaged photos for both protagonists',async()=>{
 for(const gender of ['male','female'])for(const id of [...WEALTH_DRAMAS.map(e=>e.id),'future']){const src=dramaImage(id,gender),b=await readFile(new URL('../public'+src,import.meta.url));assert.equal(b.readUInt16BE(0),0xffd8);}
});
