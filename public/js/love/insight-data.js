import {SPIN_RULES,score} from './engine.js?v=20261206-35';
import {outcomeProbabilities,outcomeById} from './wealth-endings.js?v=20261206-35';
export function colorChances(rush=false){const w=SPIN_RULES.weights.map((w,i)=>w*(rush?SPIN_RULES.rushBoost**i:1)),sum=w.reduce((a,b)=>a+b,0);return w.map(v=>v/sum);}
export const endingChances=outcomeProbabilities;
export function makeRecord(s,id=globalThis.crypto?.randomUUID?.()||String(Date.now()),finishedAt=new Date().toISOString()){return {id,finishedAt,name:s.name,gender:s.gender,endingId:s.endingId,tier:s.tier,score:score(s)};}
export function rankingRows(records){
 const rows=(Array.isArray(records)?records:[]).filter(r=>r&&typeof r.name==='string'&&Number.isInteger(r.score)&&r.score>=1&&r.score<=99&&outcomeById(r.endingId)).map(r=>({...r,name:r.name.slice(0,12),finishedAt:typeof r.finishedAt==='string'?r.finishedAt:''}));
 rows.sort((a,b)=>b.score-a.score||b.finishedAt.localeCompare(a.finishedAt));
 return rows.slice(0,100).map((r,i,all)=>({...r,rank:all.findIndex(other=>other.score===r.score)+1}));
}
