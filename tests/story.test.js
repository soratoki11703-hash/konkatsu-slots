import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { Story } from '../public/js/love/story.js';
import { createLife, spin as oldSpin, GAMES } from '../public/js/love/engine.js';

test('The consultation opens the official LINE profile and offers the same ID for manual search', async () => {
  const js = await readFile(new URL('../public/js/love/story-edition.js',import.meta.url),'utf8');
  assert.doesNotMatch(js,/liff\.line\.me|honkikon\.com\/line\/official/);
  assert.ok(js.includes("const LINE_ID='@931ifrgg'"));
  assert.ok(js.includes("'https://line.me/R/ti/p/'+encodeURIComponent(LINE_ID)"));
  assert.match(js,/<a [^>]*href="\${LINE_URL}"[^>]*data-cv="official-line"/);
  assert.ok(js.includes('ホンキ婚の公式LINEで相談する'));
  assert.ok(js.includes('<strong>${LINE_ID}</strong>'));
  assert.ok(js.includes('IDをコピー'));
});

test('Both stories run the original reels, cut-ins and impact effects', async () => {
  const js = await readFile(new URL('../public/js/love/story-edition.js',import.meta.url),'utf8');
  for (const name of ['reels','cutin','rush','impact','haptics','rail']) {
    assert.ok(js.includes('./'+name+'.js?'),name);
  }
  for (const game of ['wealth','first']) {
    assert.deepEqual(Story.games[game].stats,GAMES[game].stats);
    assert.deepEqual(Story.games[game].ages,GAMES[game].ages);
    for (const force of [null,'rush','freeze',5,6]) {
      const before=createLife(game,{seed:46}), after=Story.create(game,{},46);
      assert.deepEqual(before.values,after.values);
      const expected=oldSpin(before,force), actual=Story.spin(after,force);
      for(const key of ['tiers','gains','freeze','rush'])assert.deepEqual(actual[key],expected[key]);
      assert.deepEqual(before.values,after.values);
      const tier=expected.freeze?7:Math.max(...expected.tiers);
      assert.equal(after.bestTier,tier);
      assert.equal(after.hitSpins,tier>=5?1:0);
    }
  }
});
import wealth from '../public/js/love/ending-wealth.js';
import first from '../public/js/love/ending-first.js';

function replay(game,seed,decisions) {
  const s=Story.create(game,{},seed),rolls=[];
  for(const age of s.config.ages) {
    const {tiers,rush,freeze}=Story.spin(s);
    assert.equal(s.age,age);
    rolls.push({tiers,rush,freeze});
    if(s.pending)Story.choose(s,decisions[s.history.length]);
  }
  return {s,rolls};
}

for (const [game,ages,count,mean] of [['wealth',[18,26,30],25,74],['first',[15,22,28],16,81.6]]) {
  test(game + ': changing each important choice can change the ending on identical reels', () => {
    const original=replay(game,46,[0,0,0]);
    for (let i=0;i<3;i++) {
      const decisions=[0,0,0];
      decisions[i]=1;
      const changed=replay(game,46,decisions);
      assert.deepEqual(changed.rolls,original.rolls);
      assert.notEqual(changed.s.history[i].after,original.s.history[i].after);
      assert.notEqual(changed.s.end.id,original.s.end.id,ages[i]+'歳');
    }
  });

  test(game + ': exactly three fixed choices, all endings reachable and scores in range', () => {
    const seen=new Set(), expected=new Map();
    assert.deepEqual(Story.periods[game],ages);
    let sum=0;
    for(let seed=0;seed<10000;seed++){
      const s=Story.create(game,{},seed);
      for(const age of s.config.ages){
        assert.equal(Story.spin(s).age,age);
        if(!s.pending)continue;
        const labels=s.pending.options.map(o=>o.label);
        assert.equal(labels.length,2);
        if(!expected.has(s.age))expected.set(s.age,labels);
        assert.deepEqual(labels,expected.get(s.age));
        assert.equal(Story.spin(s),null);
        Story.choose(s,(seed>>s.history.length)&1);
        assert.equal(Story.choose(s,0),null);
      }
      assert.deepEqual(s.history.map(x=>x.age),ages);
      assert.equal(Story.spin(s),null);
      seen.add(s.end.id);
      sum+=Story.score(s);
    }
    assert.equal(seen.size,count);
    assert.ok(Math.abs(sum/10000-mean)<0.5);
    for(const {id} of Story.catalogue(game)){
      assert.ok(seen.has(id));
      const image=({wealth,first})[game][id];
      assert.match(image,/^data:image\/webp;base64,/);
      assert.equal(Buffer.from(image.split(',')[1],'base64').toString('ascii',8,12),'WEBP');
    }
  });

  test(game + ': all previews reproduce their three choices, ending and hit counts', () => {
    for(const {id} of Story.catalogue(game)){
      const preview=Story.example(game,id);
      assert.equal(preview.end.id,id);
      assert.deepEqual(preview.history.map(h=>h.age),ages);
      const {s,rolls}=replay(game,preview.seed,preview.history.map(h=>h.i));
      assert.deepEqual(s.end,preview.end);
      assert.deepEqual(s.history,preview.history);
      const tiers=rolls.map(r=>r.freeze?7:Math.max(...r.tiers));
      assert.equal(preview.bestTier,Math.max(...tiers),id);
      assert.equal(preview.hitSpins,tiers.filter(t=>t>=5).length,id);
    }
  });
}
