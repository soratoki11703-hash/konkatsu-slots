// 両作品と従来のシミュレーターで同じ抽選を使う。
export const SPIN_RULES=Object.freeze({weights:Object.freeze([9,40,28,14,6,2.5,.5]),lows:Object.freeze([0,1,3,5,7,10,15]),highs:Object.freeze([0,2,4,6,9,13,20]),rushChance:.055,rushTurns:3,rushBoost:1.45,freezeChance:.001,freezeGain:15});
export const clamp = (n, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, n));
export function rng(seed) { let n = seed >>> 0; return () => ((n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296); }

export function rollReels(s, force=null) {
  const r=s.random;
  if(force==='rush')s.rush=SPIN_RULES.rushTurns;
  else if(s.rush>0)s.rush--;else if(r()<SPIN_RULES.rushChance)s.rush=SPIN_RULES.rushTurns;
  const freeze=force==='freeze'||(s.game==='wealth'?s.step===s.freezeAt:r()<SPIN_RULES.freezeChance);
  if(s.game==='wealth'&&freeze){s.freezeHit=true;s.rush=0;}
  const {weights,lows,highs}=SPIN_RULES;
  const tiers=s.values.map(()=>{if(freeze)return 6;if(typeof force==='number')return force;let roll=r()*weights.reduce((a,w,i)=>a+w*(s.rush?SPIN_RULES.rushBoost**i:1),0);for(let i=0;i<weights.length;i++){roll-=weights[i]*(s.rush?SPIN_RULES.rushBoost**i:1);if(roll<0)return i;}return 6;});
  const gains=tiers.map((t,i)=>Math.min(100-s.values[i],freeze?SPIN_RULES.freezeGain:lows[t]+Math.floor(r()*(highs[t]-lows[t]+1))));
  s.values=s.values.map((v,i)=>clamp(v+gains[i]));s.step++;
  return {tiers,gains,freeze,rush:s.rush};
}
