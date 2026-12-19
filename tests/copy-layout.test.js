import test from 'node:test';
import assert from 'node:assert/strict';
import {copyMarkup,hintMarkup} from '../public/js/love/copy-layout.js';
import {createLife,eventFor} from '../public/js/love/engine.js';
import {WEALTH_DRAMAS} from '../public/js/love/wealth-drama.js';
test('all two-column choices retain their wording and use short Japanese phrase groups',()=>{
 const labels=new Set(WEALTH_DRAMAS.flatMap(e=>e.options.map(o=>o[0])));
 for(const game of ['wealth','first'])for(const hometown of ['city','country'])for(const healthy of [false,true])for(let step=1;step<=16;step++){
  const s={...createLife(game,{hometown,seed:7}),step,partnerOffer:'office',reunited:healthy,dating:healthy,married:healthy,intact:healthy};
  const e=eventFor(s);if(e)for(const o of e.options)labels.add(o[0]);
 }
 for(const label of labels){const html=copyMarkup(label);assert.ok(html.includes('copy-unit'),label);assert.equal(html.replace(/<[^>]+>/g,''),label);for(const match of html.matchAll(/<span class="copy-unit">([^<]+)<\/span>/g))assert.ok([...match[1]].length<=6,label+' / '+match[1]);}
});
test('unmapped copy remains escaped text, including user-provided markup characters',()=>{
 assert.equal(copyMarkup('<img onerror="x"> & あの子'), '&lt;img onerror=&quot;x&quot;&gt; &amp; あの子');
 assert.equal(copyMarkup('総理大臣と結婚'),'総理大臣と結婚');
});

test('growth numbers and explanatory hints keep their original accessible wording',()=>{
 for(const text of ['教養 +5 / 気品 +4 · 理解を求めて話し合う','会話 +5 / 生活への信頼を育てる','勇気と会話で、再会のチャンス'])assert.equal(hintMarkup(text).replace(/<[^>]+>/g,''),text);
});
