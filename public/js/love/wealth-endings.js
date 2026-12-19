import {OUTCOME_MODEL} from './wealth-model.js?v=20261206-35';
export {OUTCOME_MODEL};
// Social-status marriage edition. Stable IDs preserve the calibrated 25-way distribution.
// Skill order: 美貌・教養・気品・生活力・愛嬌・度胸. Coefficients are game rules.
const rows=[
 ['actress','皇室ゆかりの名家と結婚','皇室ゆかりの名家と結婚',.3,7,'wife',1.1,[.6,0,.3,.4,.5,0],'皇室への献上をかなえるほどの財と、代々の文化を受け継ぐ名家へ。'],
 ['gravure','総理大臣と結婚','総理大臣と結婚',.5,6,'wife',.8,[.5,.4,0,0,0,.7],'国の未来を担う相手と、かけがえのない日常を分かち合う。'],
 ['av','世界的な財閥一族と結婚','世界的な財閥一族と結婚',.5,6,'wife',.6,[0,1.4,0,0,0,.5],'国境を越える事業と資産。その中心で、ふたりの暮らしが始まる。'],
 ['ana','大企業の会長と結婚','大企業の会長と結婚',.5,6,'wife',.8,[0,0,0,.5,1.1,0],'多くの事業を率いる相手と、落ち着いた豊かな未来へ。'],
 ['idol','世界企業の創業者と結婚','世界企業の創業者と結婚',.7,6,'wife',.8,[.6,0,0,.8,0,0],'世界を変える挑戦を続ける相手と、新しい人生をひらく。'],
 ['streamer','上場企業の経営者と結婚','上場企業の経営者と結婚',1,6,'wife',.5,[0,0,0,.4,.8,0],'大きな決断のそばに、ふたりで過ごす穏やかな時間がある。'],
 ['ojou','名門旧家の跡継ぎと結婚','名門旧家の跡継ぎと結婚',1,6,'wife',.6,[.5,0,.6,0,.6,0],'長い歴史と文化を受け継ぎ、あなたらしい新しい家族をつくる。'],
 ['ca','医療グループの理事長と結婚','医療グループの理事長と結婚',1.5,5,'wife',.6,[0,0,.8,.6,0,0],'人々の暮らしを支える相手と、確かな基盤のある家庭へ。'],
 ['hoiku','大学教授と結婚','大学教授と結婚',4,2,'wife',.25,[0,0,0,0,.4,0],'知識と好奇心に満ちた、深く豊かな毎日を分かち合う。'],
 ['nurse','弁護士と結婚','弁護士と結婚',5,3,'wife',.25,[0,0,0,0,0,.5],'それぞれの仕事と想いを尊重し、信頼で結ばれた家庭へ。'],
 ['mate','医師と結婚','医師と結婚',7,2,'wife',.25,[0,0,.4,0,0,0],'忙しい日々の中でも、お互いをいたわる時間を大切に。'],
 ['app','大手企業の管理職と結婚','大手企業の管理職と結婚',12,1,'wife',.25,[.4,0,.2,0,0,0],'安定した暮らしの中で、ふたりの未来を少しずつ育てる。'],
 ['office','支え合える相手と結婚','支え合える相手と結婚',14,1,'wife',.2,[0,0,0,.3,.2,0],'肩書きの先にある、大切な人とのあたたかな日常。'],
 ['gf','交際中、結婚はこれから','交際中、結婚はこれから',10,0,'single',.05,[0,0,0,-.5,.3,0],'結婚はまだ先。ふたりの意思を確かめながら歩いていく。'],
 ['sefle','名家とのご縁は、友人止まり','名家とのご縁は、友人止まり',5,0,'single',.15,[.4,1,0,-.4,0,0],'憧れの世界とつながった。その出会いを、次の一歩へ。'],
 ['affair','価値観が合わず、破談','価値観が合わず、破談',1.5,0,'single',.1,[0,.6,0,.2,.5,0],'話し合った末に別々の未来へ。自分の大切にしたい暮らしを探そう。'],
 ['tsutsu','家族の反対で、破談','家族の反対で、破談',.5,0,'single',-.2,[0,0,0,.6,-.5,0],'このご縁には区切りをつけた。あなたの人生は、まだ続く。'],
 ['soap','仕事を選んだ人生','仕事を選んだ人生',8,0,'single',-.3,[-.3,0,0,.5,-.5,0],'今は自分の仕事に情熱を注ぐ。未来の可能性を自分で広げていく。'],
 ['himo','自分の事業で、成功へ','自分の事業で、成功へ',1.5,0,'single',0,[.8,.4,0,-1.2,0,0],'新しい挑戦が実を結び、自分の力で豊かな未来をひらいた。'],
 ['oshi','憧れを追いかける日々','憧れを追いかける日々',2.5,0,'single',-.4,[0,0,0,.4,-.4,0],'好きなことに夢中になれる時間が、新たな出会いを運んでくる。'],
 ['tired','出会いをひと休み','出会いをひと休み',5,0,'single',-.4,[-.4,0,-.3,0,0,0],'自分をいたわる穏やかな日々。次のご縁は、自分のペースで。'],
 ['virgin','新しいご縁を待つ人生','新しいご縁を待つ人生',17,0,'single',-.9,[-.6,0,0,0,-.7,0],'まだ知らない誰かと出会う、その日のために。物語はここから。'],
 ['chikan','海外で始める、新生活','海外で始める、新生活',.4,0,'single',-.3,[0,0,0,0,-.4,0],'いつもの場所を離れ、新しい世界で自分らしい人生を始める。'],
 ['tosatsu','学び直しから、再出発','学び直しから、再出発',.4,0,'single',-.3,[-.4,0,0,0,0,0],'新しく身につけた力が、未来への扉を開いていく。'],
 ['enko','人生を変える、再挑戦','人生を変える、再挑戦',.2,0,'single',-.2,[0,0,0,.4,-.3,0],'もう一度、望む未来へ。自分の意思で大きな一歩を踏み出した。'],
];
export const WEALTH_ENDINGS=Object.freeze(rows.map(([id,name,femaleName,share,tier,group,o,f,story])=>Object.freeze({id,name,femaleName,share,tier,group,o,f:Object.freeze(f),story})));
export const outcomeName=(e,gender='male')=>gender==='female'?e.femaleName:e.name;
export const outcomeById=id=>WEALTH_ENDINGS.find(e=>e.id===id);
export const outcomeImage=(e,gender='male')=>'/assets/love/social-endings/'+e.id+'.jpg';
// Fitted against this game's 12-turn growth and a 50/50 choice policy, not real demographics.

const softmax=x=>{const m=Math.max(...x),w=x.map(v=>Math.exp(v-m)),sum=w.reduce((a,b)=>a+b,0);return w.map(v=>v/sum);};
export function outcomeLogits(s){
 const z=s.values.map((v,i)=>(v-OUTCOME_MODEL.mean[i])/OUTCOME_MODEL.sd[i]),o=z.reduce((a,b)=>a+b,0)/6/OUTCOME_MODEL.osd;
 return WEALTH_ENDINGS.map((e,i)=>{
  if(e.id==='virgin'&&s.partnerOffer)return -Infinity;
  let x=OUTCOME_MODEL.b[i]+e.o*o*1.2+e.f.reduce((sum,f,j)=>sum+f*z[j]*.8,0);
  if(s.relationshipChoice==='keep')x+=e.id==='gf'&&s.partnerOffer!=='gf'?-1.5:e.group==='wife'?-.5:0;
  if(s.relationshipChoice==='bye')x+=e.id===s.partnerOffer?-4:e.tier>=5?.8:0;
  return x;
 });
}
export function outcomeProbabilities(s){
 if(s.freezeHit)return WEALTH_ENDINGS.map((e,i)=>i===0?1:0);
 const p=softmax(outcomeLogits(s)),keep=s.relationshipChoice==='keep'&&outcomeById(s.partnerOffer)? .42:0;
 return p.map((v,i)=>v*(1-keep)+(WEALTH_ENDINGS[i].id===s.partnerOffer?keep:0));
}
export function drawOutcome(s){const p=outcomeProbabilities(s);let r=s.random();for(let i=0;i<p.length;i++){r-=p[i];if(r<0)return {outcome:WEALTH_ENDINGS[i],p:p[i]};}return {outcome:WEALTH_ENDINGS.at(-1),p:p.at(-1)};}
export function offerPartner(s){
 const z=(s.values[0]+s.values[4]*1.2+s.values[2]*.5+s.values[3]*.3)/3;
 if(s.random()>=1/(1+Math.exp(-(z-38)/5)))return null;
 const candidates=[['streamer',.4,0],['ojou',.4,0],['ca',2.6,1],['nurse',6,2],['hoiku',6,2],['mate',17,3],['app',18,4],['gf',14,4],['office',22,5]];
 const w=candidates.map(([,weight,rank])=>weight*Math.exp((z-38)/13*(4-rank)*.55));let r=s.random()*w.reduce((a,b)=>a+b,0);
 for(let i=0;i<w.length;i++){r-=w[i];if(r<0)return candidates[i][0];}return 'office';
}
