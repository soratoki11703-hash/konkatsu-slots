import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {GAMES,createLife,spin,eventFor,choose,probability,finishWealth,ending} from '../public/js/love/engine.js';

function play(game,seed){
  const s=createLife(game,{seed});
  for(let i=0;i<GAMES[game].ages.length;i++){
    assert.ok(spin(s));
    if(s.pending){assert.equal(spin(s),null);assert.ok(choose(s,seed%2));assert.equal(choose(s,0),null);}
    assert.ok(s.values.every(n=>n>=0&&n<=100));
  }
  if(game==='wealth')assert.ok(finishWealth(s));
  assert.ok(s.done);assert.equal(spin(s),null);assert.ok(ending(s));
  return s;
}
test('the two games each have six stats and separate complete life journeys',()=>{
  assert.equal(GAMES.first.stats.length,6);assert.equal(GAMES.wealth.stats.length,6);
  assert.equal(GAMES.first.ages[0],5);assert.equal(GAMES.first.ages.at(-1),80);
  assert.equal(GAMES.wealth.ages.at(-1),32);
  assert.notDeepEqual(GAMES.first.stats,GAMES.wealth.stats);
});
test('wealth protagonist defaults to male and supports the female edition',()=>{
  assert.equal(createLife('wealth',{seed:4}).gender,'male');
  assert.equal(createLife('wealth',{gender:'female',seed:4}).gender,'female');
  assert.equal(createLife('wealth',{gender:'invalid',seed:4}).gender,'male');
});
test('all sixteen choice photographs and two alpha cutouts are packaged',async()=>{
  const names=['study-world','friendship-world','university-world','career-world','conversation-world','elegance-world','gala-world','introduction-world'];
  for(const name of names)for(const suffix of ['','-male']){
    const data=await readFile(new URL('../public/assets/love/choices/'+name+suffix+'.jpg',import.meta.url));
    assert.equal(data.readUInt16BE(0),0xffd8);assert.ok(data.length>10000);
  }
  for(const kind of ['gold','rainbow']){
    const data=await readFile(new URL('../public/assets/love/cutin-'+kind+'-transparent.png',import.meta.url));
    assert.equal(data.toString('ascii',1,4),'PNG');assert.equal(data[25],6,'RGBA image');
  }
});
test('first love: 1,000 seeded lives include both lifelong love and different paths',()=>{
  let wins=0,marriages=0,separations=0;
  for(let seed=1;seed<=1000;seed++){
    const s=play('first',seed),r=ending(s);
    if(s.married)marriages++;
    if(s.married&&!s.intact)separations++;
    if(r.won){wins++;assert.ok(s.reunited&&s.dating&&s.married&&s.intact);}
    assert.equal(s.history.length,8);
    assert.equal(r.won,s.married&&s.intact);
  }
  assert.ok(wins>0&&wins<marriages);assert.ok(separations>0);
});
test('a lost connection cannot become a marriage or a lifelong result',()=>{
  const s=createLife('first',{seed:1});
  while(s.step<8){spin(s);if(s.pending){if(eventFor(s).kind==='reunion')s.random=()=>.999;choose(s,0);}}
  assert.ok(!s.reunited&&!s.dating);
  while(!s.done){spin(s);if(s.pending)choose(s,0);}
  assert.ok(!s.married&&!ending(s).won);
});
test('wealth: 1,000 seeded lives complete the 25-outcome marriage draw',()=>{
  const tiers=new Set();
  for(let seed=1;seed<=1000;seed++){
    const s=play('wealth',seed);tiers.add(s.tier);
    assert.ok(s.tier>=0&&s.tier<=7);assert.ok(s.history.length===5+Number(!!s.partnerOffer)+Number(s.dramaResolved));assert.ok(s.endingId);
    assert.equal(finishWealth(s),null);
  }
  assert.ok(tiers.has(0)&&tiers.has(7));
});
test('rare spins cap growth and do not bypass life milestones',()=>{
  for(const game of ['first','wealth']){
    const s=createLife(game,{seed:5});s.values.fill(99);
    const r=spin(s,'freeze');assert.ok(r.freeze&&r.tiers.every(t=>t===6));
    assert.deepEqual(s.values,[100,100,100,100,100,100]);
    if(s.pending)choose(s,0);
    assert.ok(s.values.every(v=>v===100));
  }
});
test('life choices keep their probability bounded and render before completion',()=>{
  const s=createLife('first',{seed:14});
  assert.equal(ending(s),null);assert.equal(choose(s,0),null);
  while(!s.done){spin(s);if(s.pending){const p=probability(s,eventFor(s));assert.ok(p>=0&&p<=1);choose(s,0);}}
  assert.equal(createLife('first',{seed:99}).values.join(),createLife('first',{seed:99}).values.join());
});
test('both pages include six-slot grid, separate game IDs, and working entry points',async()=>{
  for(const [path,game] of [['first-love','first'],['tamanokoshi','wealth']]){
    const html=await readFile(new URL('../public/'+path+'/index.html',import.meta.url),'utf8');
    assert.ok(html.includes(`data-game="${game}"`));
    const scripts=[...html.matchAll(/<script type="module" src="([^"?]+)/g)].map(m=>m[1]);
    assert.deepEqual(scripts,['/js/love/story-edition.js','/js/love/press-feedback.js']);
    for (const src of scripts) assert.ok((await readFile(new URL('../public'+src,import.meta.url))).length);
    assert.ok(html.includes('id="reels"'));
    assert.ok(html.includes('id="spin"'));
    assert.ok(html.includes('class="spin-medallion"'));
  }
  const css=await readFile(new URL('../public/css/love.css',import.meta.url),'utf8');
  assert.ok(css.includes('grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr))'));
});


test('every wealth ending has a packaged photograph, including both solo protagonists',async()=>{
  for(const name of ['0-male','0-female','1','2','3','4','5','6','7']){
    const data=await readFile(new URL('../public/assets/love/endings/ending-'+name+'.jpg',import.meta.url));
    assert.equal(data.readUInt16BE(0),0xffd8);assert.ok(data.length>10000);
  }
});
test('forced rush starts three boosted turns and then expires',()=>{
  const s=createLife('wealth',{seed:1});s.random=()=>.5;
  assert.equal(spin(s,'rush').rush,3);
  for(const remaining of [2,1,0]){
    if(s.pending)choose(s,0);
    spin(s);assert.equal(s.rush,remaining);
  }
});


test('pachinko effect lettering is packaged with real alpha channels',async()=>{
  for(const name of ['moteki-rainbow-logo','cutin-gold-word','cutin-rainbow-word','freeze-word']){
    const data=await readFile(new URL('../public/assets/love/'+name+'.png',import.meta.url));
    assert.equal(data.toString('ascii',1,4),'PNG');assert.equal(data[25],6);assert.ok(data.length>10000);
  }
});


test('Japanese illustrated frames and logo are packaged with alpha channels',async()=>{
  for(const name of ['japan-cabinet-frame','japan-cutin-frame','japan-moteki-logo','japan-title','japan-slim-frame','enmusubi-button']){
    const data=await readFile(new URL('../public/assets/love/'+name+'.png',import.meta.url));
    assert.equal(data.toString('ascii',1,4),'PNG');assert.equal(data[25],6);assert.ok(data.length>10000);
  }
});


test('photographic lightning cut-ins carry real RGBA transparency',async()=>{
  for(const name of ['real-cutin-gold','real-cutin-rainbow','real-cutin-freeze']){
    const data=await readFile(new URL('../public/assets/love/'+name+'.png',import.meta.url));
    assert.equal(data.toString('ascii',1,4),'PNG');assert.equal(data[25],6);assert.ok(data.length>10000);
  }
});


test('the phone background matches the 430 by 932 portrait canvas',async()=>{
  const data=await readFile(new URL('../public/assets/love/japan-phone-stage.png',import.meta.url));
  assert.equal(data.toString('ascii',1,4),'PNG');
  const ratio=data.readUInt32BE(16)/data.readUInt32BE(20);
  assert.ok(Math.abs(ratio/(430/932)-1)<.005,'background aspect differs by less than 0.5%');
});
