import test from 'node:test';
import assert from 'node:assert/strict';
import {GAMES,createLife,spin,choose,finishWealth,ending} from '../public/js/love/engine.js';
import {WEALTH_ENDINGS,outcomeProbabilities,outcomeName,outcomeImage} from '../public/js/love/wealth-endings.js?v=20261206-28';
import {rankingRows,makeRecord} from '../public/js/love/insight-data.js';
const target=[.3,.5,.5,.5,.7,1,1,1.5,4,5,7,12,14,10,5,1.5,.5,8,1.5,2.5,5,17,.4,.4,.2];
const adult=(seed=70000)=>{const s=createLife('wealth',{seed});while(s.step<GAMES.wealth.ages.length){spin(s);if(s.pending)choose(s,s.random()<.5?0:1);}return s;};
test('25 distinct endings retain every reference target share and total 100%',()=>{assert.equal(new Set(WEALTH_ENDINGS.map(e=>e.id)).size,25);assert.deepEqual(WEALTH_ENDINGS.map(e=>e.share),target);assert.ok(Math.abs(target.reduce((a,b)=>a+b,0)-100)<1e-10);for(const e of WEALTH_ENDINGS){assert.ok(outcomeName(e,'male'));assert.ok(outcomeName(e,'female'));}});
test('all outcomes form a distribution; ability allocation changes the outcome even at equal score',()=>{const a=adult(),b={...a,values:[80,20,50,50,50,50],freezeHit:false,partnerOffer:null,relationshipChoice:null},c={...b,values:[20,80,50,50,50,50]};for(const s of [a,b,c]){const p=outcomeProbabilities(s);assert.equal(p.length,25);assert.ok(p.every(x=>x>=0&&x<=1));assert.ok(Math.abs(p.reduce((a,b)=>a+b,0)-1)<1e-10);}assert.notDeepEqual(outcomeProbabilities(b),outcomeProbabilities(c));});
test('keep contributes at least 42% to the actual partner; leaving lowers that partner chance',()=>{const s={...adult(),freezeHit:false,partnerOffer:'office',relationshipChoice:'keep'};const i=WEALTH_ENDINGS.findIndex(e=>e.id==='office'),keep=outcomeProbabilities(s);assert.ok(keep[i]>=.42);assert.equal(keep[21],0);s.relationshipChoice='bye';assert.ok(outcomeProbabilities(s)[i]<keep[i]);});
test('freeze is drawn once per life, takes place in adulthood, and guarantees the top ending',()=>{const s=createLife('wealth',{seed:6});s.freezeAt=5;let hits=0;while(s.step<12){const r=spin(s);if(r.freeze)hits++;if(s.pending)choose(s,0);}assert.equal(hits,1);assert.ok(s.freezeHit);assert.deepEqual(outcomeProbabilities(s),[1,...Array(24).fill(0)]);finishWealth(s);assert.equal(s.endingId,'actress');assert.equal(ending(s).share,.3);assert.equal(finishWealth(s),null);});
test('unseen seeded lives reproduce target shares in expectation under half-half decisions',()=>{const sums=Array(25).fill(0),n=12000;for(let seed=400001;seed<400001+n;seed++){const p=outcomeProbabilities(adult(seed));p.forEach((x,i)=>sums[i]+=x);}for(let i=0;i<25;i++){const actual=sums[i]/n*100;assert.ok(Math.abs(actual-target[i])<Math.max(.12,target[i]*.08),`${WEALTH_ENDINGS[i].id}: ${actual}% vs ${target[i]}%`);}});
test('completion records rank exclusively by score with shared ranks across different endings',()=>{const a=adult();finishWealth(a);const record=makeRecord(a,'a','2026-12-06');const rows=rankingRows([{...record,score:80,endingId:'office'},{...record,id:'b',score:80,endingId:'actress'},{...record,id:'c',score:70},null,{score:Infinity}, {...record,endingId:'missing'}]);assert.equal(rows.length,3);assert.deepEqual(rows.map(r=>r.rank),[1,1,3]);assert.deepEqual(rows.map(r=>r.score),[80,80,70]);});

test('all 25 endings have unique new image files; crest and frame preserve real alpha',async()=>{
 const {readFile}=await import('node:fs/promises'),{createHash}=await import('node:crypto'),hashes=new Set();
 for(const e of WEALTH_ENDINGS){const image=await readFile(new URL('../public'+outcomeImage(e),import.meta.url));assert.equal(image.readUInt16BE(0),0xffd8);assert.ok(image.length>10000);hashes.add(createHash('sha256').update(image).digest('hex'));}
 assert.equal(hashes.size,25);
 for(const id of ['result-emblem','result-frame']){const image=await readFile(new URL('../public/assets/love/result-cards/'+id+'.png',import.meta.url));assert.equal(image[25],6,'RGBA image');}
});
