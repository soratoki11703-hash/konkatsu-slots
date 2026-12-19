import {writeFile} from 'node:fs/promises';
import {createLife,spin,choose} from '../public/js/love/engine.js?v=20261206-31';
import {firstEndingId} from '../public/js/love/first-journey.js?v=20261206-31';
const n=50000,out={};
for(const hometown of ['city','country']){const counts={forever:0,parted:0,precious:0,friend:0,memory:0};for(let seed=200001;seed<200001+n;seed++){const s=createLife('first',{seed,hometown});while(!s.done){spin(s);if(s.pending)choose(s,s.random()<.5?0:1);}counts[firstEndingId(s)]++;}out[hometown]=Object.fromEntries(Object.entries(counts).map(([id,count])=>[id,Math.round(count/n*10000)/100]));}
await writeFile(new URL('../public/js/love/first-baselines.js',import.meta.url),'// 50,000 seeded lives per region; 50/50 decisions. Re-run tools/calibrate-first.mjs after changing first-love rules.\nexport const FIRST_BASELINE_SAMPLES='+n+';\nexport const FIRST_BASELINES='+JSON.stringify(out)+';\n');console.log(out);
