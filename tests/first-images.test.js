import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createLife,eventFor} from '../public/js/love/engine.js';
import {firstChoiceImages,FIRST_CUTINS,firstEnding} from '../public/js/love/first-journey.js';

test('all 32 healthy-path choice photos are distinct first-love assets at their actual milestones',async()=>{
 const images=new Set();
 for(const hometown of ['city','country'])for(const step of [2,4,5,8,10,12,14,16]){
  const state={...createLife('first',{hometown,seed:7}),step,reunited:true,dating:true,married:true,intact:true};
  const pair=firstChoiceImages(state,eventFor(state));assert.equal(pair.length,2);assert.notEqual(...pair);
  for(const src of pair){assert.ok(src.startsWith('/assets/love/first-journey/choice-'));images.add(src);const b=await readFile(new URL('../public'+src,import.meta.url));assert.equal(b.readUInt16BE(0),0xffd8);}
 }
 assert.equal(images.size,32);
});
test('failed relationship milestones use independent-life photos instead of couple or wedding photos',()=>{
 for(const step of [8,10,12,14,16]){
  const state={...createLife('first',{seed:7}),step,intact:false};
  for(const src of firstChoiceImages(state,eventFor(state)))assert.ok(src.includes('/independent-'));
 }
});
test('all cut-ins have dedicated transparent plates and first-love outcomes no longer borrow wealth photos',async()=>{
 for(const scene of Object.values(FIRST_CUTINS)){const b=await readFile(new URL('../public'+scene.src,import.meta.url));assert.equal(b[25],6);assert.ok(scene.src.includes('/first-journey/'));}
 for(const hometown of ['city','country'])for(const flags of [{},{reunited:true},{dating:true},{married:true,intact:true},{married:true,intact:false}]){
  const e=firstEnding({...createLife('first',{hometown,seed:7}),...flags});assert.ok(e.image.includes('/first-journey/'));assert.ok(e.frame.includes('/first-journey/'));
 }
});
