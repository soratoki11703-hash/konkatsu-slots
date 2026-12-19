import test from 'node:test';
import assert from 'node:assert/strict';
import {createHaptics} from '../public/js/love/haptics.js';

test('unsupported or browser-blocked vibration never prevents game interaction',()=>{
  assert.equal(createHaptics({navigatorRef:{},documentRef:{}}).tap(),false);
  assert.equal(createHaptics({navigatorRef:{vibrate(){throw new Error('blocked');}},documentRef:{}}).tap(),false);
  let calls=0;
  const h=createHaptics({navigatorRef:{userActivation:{hasBeenActive:false},vibrate(){calls++;return true;}},documentRef:{}});
  assert.equal(h.rush(),false);assert.equal(calls,0);
});
test('active supported devices receive short press and stronger rare-hit feedback',()=>{
  const calls=[];
  const h=createHaptics({navigatorRef:{userActivation:{hasBeenActive:true},vibrate(p){calls.push(p);return true;}},documentRef:{visibilityState:'visible'}});
  assert.equal(h.tap(),true);assert.ok(calls[0]>0&&calls[0]<50);
  assert.equal(h.land(6),true);assert.ok(Array.isArray(calls[1]));assert.ok(calls[1].length>1);
});
test('leaving the page cancels vibration and suppresses subsequent feedback',()=>{
  const doc=new EventTarget();doc.visibilityState='visible';const calls=[];
  const h=createHaptics({navigatorRef:{vibrate(p){calls.push(p);return true;}},documentRef:doc});
  h.freeze();doc.visibilityState='hidden';doc.dispatchEvent(new Event('visibilitychange'));
  assert.equal(calls.at(-1),0);const count=calls.length;
  assert.equal(h.land(5),false);assert.equal(calls.length,count);
});
