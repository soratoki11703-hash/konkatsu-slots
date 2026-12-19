import test from 'node:test';
import assert from 'node:assert/strict';
import {WEALTH_ENDINGS,outcomeImage} from '../public/js/love/wealth-endings.js';
test('the top endings represent the new social-status marriage concept',()=>{
 assert.equal(WEALTH_ENDINGS[0].name,'皇室ゆかりの名家と結婚');assert.equal(WEALTH_ENDINGS[0].tier,7);assert.equal(WEALTH_ENDINGS[1].name,'総理大臣と結婚');
 for(const e of WEALTH_ENDINGS){assert.doesNotMatch(e.name,/AV|グラドル|セフレ|童貞|風俗|逮捕|慰謝料/);assert.equal(e.group==='jail',false);assert.ok(outcomeImage(e).startsWith('/assets/love/social-endings/'));}
});
