import {WEALTH_ENDINGS,outcomeById,outcomeName,drawOutcome,offerPartner,outcomeProbabilities} from './wealth-endings.js?v=20261206-35';
import {WEALTH_DRAMA_RULES,planWealthDrama,wealthDramaEvent,dramaProbability,resolveWealthDrama} from './wealth-drama.js?v=20261206-33';
export {WEALTH_ENDINGS,outcomeName,outcomeById,outcomeProbabilities};
import {SPIN_RULES,clamp,rng,rollReels} from './slot-roll.js?v=20261217-2';
export {SPIN_RULES,clamp,rng};
export const GAMES = {
  first: {
    title: '初恋から、一生。', subtitle: '小学生で出会った、あの子と。', kicker: 'FIRST LOVE, FOREVER',
    goal: '6歳で出会った幼馴染と結婚し、80歳まで添い遂げる',
    stats: ['笑顔', '会話', '勇気', '誠実さ', '思いやり', 'ご縁'],
    ages: [5, 6, 9, 12, 15, 18, 20, 22, 25, 28, 32, 38, 45, 55, 65, 80],
    scenes: ['幼稚園。まだ知らない、これからの出会い。', '入学の日。幼馴染になる、あの子と出会う。', '放課後、いつもの公園。', '卒業。別々の学校へ。', '久しぶりの同窓会。', '進学。少し遠くなる距離。', '大人になったふたり。', '仕事も、恋も、まだ手探り。', '友達の結婚式の帰り道。', '一緒に暮らす未来を考える。', '日々の小さな「ありがとう」。', '忙しさの中でも、ふたりの時間。', '変わっていく暮らしと気持ち。', 'これから、どこへ行こう。', 'ふたりで歩く、いつもの道。', '最初に好きになった人が、隣にいる。'],
  },
  wealth: {
    title: '玉の輿スロット', subtitle: 'この人生、どこまで華やぐ？', kicker: 'A LITTLE LUCK. A GRAND LIFE.',
    goal: '6つの魅力を磨き、名家・経営者・専門家との結婚を目指す',
    stats: ['美貌', '教養', '気品', '生活力', '愛嬌', '度胸'],
    ages: [6, 9, 12, 15, 18, 20, 22, 24, 26, 28, 30, 32],
    scenes: ['あなたの物語が、いま始まる。', '好きなことを見つけよう。', '進路を決める、はじめの一歩。', '自分らしい魅力を育てる。', '新しい世界への扉が開く。', '少し背伸びした社交の場。', '仕事と出会い、どちらも本気。', '憧れの暮らしが見えてくる。', '広がる人脈、近づくチャンス。', '運命の招待状が届く。', '自分の未来を、自分で選ぶ。', '今夜、人生が動き出す。'],
  },
};
const FIRST_EVENTS = {
  2: { title: 'はじめまして、幼馴染。', text: '小学校に入った春。あの子と、最初の友達になる日。', kind: 'memory', options: [['一緒に遊ぼう、と声をかける', '勇気 +5 / ご縁 +3', {2:5,5:3}, 4], ['笑顔で、明日も会おう', '笑顔 +5 / 思いやり +3', {0:5,4:3}, 4]] },
  4: { title: '離れても、忘れない。', text: '卒業式。ふたりは違う学校へ。つながりを残すなら？', kind: 'distance', options: [['連絡先を交換する', '会話 +5 / ご縁 +4', {1:5,5:4}, 6], ['手紙を書いて渡す', '誠実さ +5 / 思いやり +4', {3:5,4:4}, 6]] },
  5: { title: 'あの日のきみと、再会。', text: '同窓会で、初恋のあの子を見かけた。もう一度、話せるかな。', kind: 'reunion', options: [['勇気を出して話しかける', '勇気と会話で、再会のチャンス', {2:3,1:2}, 5], ['思い出の写真を見せる', 'ご縁と思いやりで、再会のチャンス', {5:3,4:2}, 5]] },
  8: { title: '今度は、恋人として。', text: 'もう「小学校の幼馴染」だけではいたくない。気持ちを伝える日。', kind: 'dating', options: [['まっすぐ、好きと伝える', '勇気・誠実さを込めて', {2:4,3:3}, 5], ['ふたりの時間を重ねる', '会話・思いやりを大切に', {1:4,4:3}, 5]] },
  10: { title: 'これからも、隣に。', text: 'ふたりの未来について、ゆっくり話す夜。', kind: 'marriage', options: [['一緒に生きていきたいと伝える', '誠実さ +5 / 思いやり +3', {3:5,4:3}, 5], ['お互いの望む暮らしを話す', '会話 +5 / 生活への信頼を育てる', {1:5,3:3}, 5]] },
  12: { title: 'すれ違う夜も、ふたりで。', text: '仕事や暮らしの変化。ふたりの時間をどうつくる？', kind: 'together', options: [['ふたりで話す時間をつくる', '会話 +4 / 思いやり +4', {1:4,4:4}, 4], ['相手を支え、自分も頼る', '誠実さ +4 / ご縁 +4', {3:4,5:4}, 4]] },
  14: { title: 'ふたりの、第二章。', text: 'これまでと違う毎日。新しい楽しみを見つけよう。', kind: 'together', options: [['初めての場所へ旅に出る', '笑顔 +4 / ご縁 +4', {0:4,5:4}, 4], ['いつもの日々を慈しむ', '思いやり +4 / 誠実さ +4', {4:4,3:4}, 4]] },
  16: { title: 'あの日の約束の、その先。', text: '小学校で出会ってから74年。今日もふたりで歩けるだろうか。', kind: 'forever', options: [['ありがとう、と手をつなぐ', 'ここまで重ねた時間を信じる', {4:3,5:3}, 3], ['また明日も、一緒にいよう', '変わらない気持ちを伝える', {3:3,0:3}, 3]] },
};
const WEALTH_EVENTS = {
  3: { title: 'どんな自分になりたい？', text: '小さな選択が、未来の魅力になる。', options: [['学びの世界を広げる', '教養 +8 / 気品 +3', {1:8,2:3}, 2], ['人とのつながりを大切に', '愛嬌 +8 / 度胸 +3', {4:8,5:3}, 2]] },
  5: { title: '新しい世界への進路。', text: '自分に投資するなら、どちらを選ぶ？', options: [['大学で専門を深める', '教養 +8 / 気品 +4', {1:8,2:4}, 3], ['仕事と経験に飛び込む', '生活力 +8 / 度胸 +4', {3:8,5:4}, 3]] },
  7: { title: '初めての社交の場。', text: 'いつもより少し華やかな夜。あなたらしい魅力は？', options: [['会話で場を明るくする', '愛嬌 +7 / 度胸 +4', {4:7,5:4}, 4], ['品よく、自分らしく過ごす', '気品 +7 / 美貌 +4', {2:7,0:4}, 4]] },
  10: { title: '運命の招待状。', text: '今夜の出会いを、次のチャンスへ。', options: [['憧れのパーティーへ', '気品 +6 / 度胸 +6', {2:6,5:6}, 5], ['友人の紹介を大切に', '愛嬌 +6 / 生活力 +6', {4:6,3:6}, 5]] },
};
export function createLife(game, {name='あなた', partner='あの子', gender='male', hometown='city', seed=Date.now()}={}) {
  if (!GAMES[game]) throw new Error('Unknown game');
  const random=rng(seed), values=Array.from({length:6},()=>8+Math.floor(random()*5));
  const freezeAt=game==='wealth'&&random()<SPIN_RULES.freezeChance?5+Math.floor(random()*7):-1;
  return {dramaRandom:rng((seed^0x74a3c19d)>>>0),dramaId:null,dramaResolved:false,relationshipStatus:null,hometown:hometown==='country'?'country':'city',freezeAt,freezeHit:false,partnerOffer:null,relationshipChoice:null,endingId:null,game,name,partner,gender:gender==='female'?'female':'male',random,values,step:0,bond:0,linked:true,reunited:false,dating:false,married:false,intact:true,history:[],rush:0,done:false,tier:0,pending:false};
}
export function average(s) { return s.values.reduce((a,b)=>a+b,0)/6; }
export function score(s) { return Math.round(clamp(35+average(s)*.65, 1, 99)); }
export function eventFor(s) {
 if(s.game==='wealth'&&s.step===WEALTH_DRAMA_RULES.step&&s.dramaId&&!s.dramaResolved)return wealthDramaEvent(s);
 if(s.game==='wealth'&&s.step===9&&s.partnerOffer&&!s.relationshipChoice){
  const name=outcomeName(outcomeById(s.partnerOffer),s.gender).replace('と結婚','').replace('あり（結婚まだ）','');
  return {kind:'commitment',title:'このご縁、どうする？',text:'今、お付き合いしている相手：'+name+'。これからの未来を選ぼう。',options:[['この人と添い遂げる','今の相手の結末に42%の当選枠を追加',{},0],['別れて、新しい出会いへ','今の相手とのご縁は薄れ、レアな結末を狙いやすくなる',{},0]]};
 }
 const event=(s.game==='first'?FIRST_EVENTS:WEALTH_EVENTS)[s.step] || null;
 if(!event||s.game!=='first')return event;
 const rural=s.hometown==='country',copy={...event,options:event.options.map(o=>[...o,{...o[2]}])};
 if(event.kind==='memory'){
   copy.text=rural?'田んぼ道の先の、小さな小学校。あの子と一緒に帰る、はじめての日。':'桜並木とビルの見える小学校。あの子と、帰り道が同じだった。';
   if(rural){copy.options[0][2]={4:5,5:3};copy.options[0][1]='思いやり +5 / ご縁 +3';}
   copy.options[0][0]=rural?'一緒に川沿いの道を帰る':'公園で一緒に遊ぼうと誘う';
   copy.options[1][0]=rural?'明日もここで会おうと約束':'笑顔で、明日も会おう';
 }
 if(event.kind==='distance')copy.text=rural?'卒業式。あの子は町の向こうの学校へ。離れても、つながる方法は？':'卒業式。電車で通う学校が別々になる。ふたりのつながりを残すなら？';
 if(event.kind==='reunion')copy.text=rural?'地元のお祭りで、幼馴染のあの子を見かけた。もう一度話せるかな。':'街のお祭りで、幼馴染のあの子と再会した。もう一度話せるかな。';
 if(event.kind==='together'){if(rural){copy.options[0][2]={4:5,5:3};copy.options[0][1]='思いやり +5 / ご縁 +3';}
   if(s.step===12){copy.options[0][0]=rural?'お茶を飲みながら、ゆっくり話す':'忙しくても、話す時間を決める';copy.options[1][0]=rural?'家の仕事も気持ちも分かち合う':'相手を支え、自分も頼る';}}
 if(event.kind==='dating'&&!s.reunited){copy.title='それぞれの、青春の先へ。';copy.text='再会のご縁には届かなかった。幼馴染との思い出を胸に、これからの毎日を選ぼう。';copy.options[0][0]='自分の未来へ、一歩を踏み出す';copy.options[1][0]='友人との時間を大切にする';}
 if(event.kind==='marriage'&&!s.dating){copy.title='自分らしい、これから。';copy.text='幼馴染との結婚へは進まなかった。それでも、大切にしたい暮らしがある。';copy.options[0][0]='これからの生き方を考える';copy.options[1][0]='大切な人とのつながりを育てる';}
 if(event.kind==='together'&&(!s.married||!s.intact)){copy.title='自分らしい日々を重ねて。';copy.text='ここまで歩んだ道も、大切な物語。今の自分にできることは？';copy.options[0][0]='大切な人と話す時間をつくる';copy.options[1][0]='自分の暮らしを整える';}
 if(event.kind==='forever'&&(!s.married||!s.intact)){copy.title='あなたが歩んだ人生。';copy.text='小学校の出会いから74年。思い出とともに、今日の時間を大切にする。';copy.options[0][0]='大切な思い出を振り返る';copy.options[1][0]='明日の楽しみを見つける';}
 return copy;
}
export function probability(s,event) {
  const skill=average(s)/100, v=s.values;
  if(s.game==='wealth'&&event.kind==='drama')return dramaProbability(s,event);
  if(s.game==='wealth') return clamp(.30+skill*.5+s.bond*.003,.15,.96);
  if(event.kind==='memory'||event.kind==='distance') return 1;
  if(event.kind==='reunion') return clamp(.30+v[5]*.004+v[2]*.003+s.bond*.004,.12,.95);
  if(event.kind==='dating') return s.reunited?clamp(.22+skill*.42+s.bond*.004,.10,.94):0;
  if(event.kind==='marriage') return s.dating?clamp(.30+skill*.45+s.bond*.003,.15,.96):0;
  return s.married&&s.intact?clamp(.43+(v[1]+v[3]+v[4])/3*.004+s.bond*.002,.2,.98):0;
}
export function spin(s, force=null) {
  if(s.done||s.pending||s.step>=GAMES[s.game].ages.length) return null;
  const result=rollReels(s,force);
  if(s.game==='wealth'&&s.step===9&&!s.freezeHit)s.partnerOffer=offerPartner(s);
  if(s.game==='wealth'&&s.step===WEALTH_DRAMA_RULES.step)s.dramaId=planWealthDrama(s);
  s.pending=!!eventFor(s);
  if(s.step===GAMES[s.game].ages.length&&!s.pending&&s.game==='first')s.done=true;
  return result;
}
export function choose(s,index) {
  const e=eventFor(s); if(!s.pending||!e||!e.options[index])return null;
  const o=e.options[index];
  if(s.game==='wealth'){
    for(const [i,n] of Object.entries(o[2]))s.values[i]=clamp(s.values[i]+n);
    s.bond=clamp(s.bond+o[3]);
    if(e.kind==='drama'){
      const result=resolveWealthDrama(s,e,index);
      s.history.push({age:GAMES.wealth.ages[s.step-1],title:e.title,choice:o[0],...result});s.pending=false;
      return result;
    }
    if(e.kind==='commitment')s.relationshipChoice=index===0?'keep':'bye';
    const text=e.kind==='commitment'?(index===0?'このご縁を大切に、未来へ進む。':'新しい出会いへ、一歩を踏み出した。'):'選んだ道で、魅力が育った。';
    s.history.push({age:GAMES.wealth.ages[s.step-1],title:e.title,choice:o[0],success:true,p:1,text});s.pending=false;
    return {success:true,p:1,text};
  }
  for(const [i,n] of Object.entries(o[2]))s.values[i]=clamp(s.values[i]+n);
  s.bond=clamp(s.bond+o[3]);
  const p=probability(s,e), success=s.random()<p;
  let text='未来につながる、一歩になった。';
  if(s.game==='first'){
    if(e.kind==='memory') text='初恋の思い出が、心に残った。';
    if(e.kind==='distance') text='離れても、思い出の糸はつながっている。';
    if(e.kind==='reunion'){s.reunited=success;text=success?'懐かしい笑顔。ふたりの時間が、また動き始めた。':'今回は会話のきっかけをつかめなかった。初恋は大切な思い出に。';}
    if(e.kind==='dating'){s.dating=success;text=success?'「私も、同じ気持ちだった」ふたりは恋人になった。':s.reunited?'大切な友達として、それぞれの道を歩むことに。':'新しい日々の中で、自分らしい人生を歩み始めた。';}
    if(e.kind==='marriage'){s.married=success;text=success?'初恋のあの子と、人生のパートナーになった。':'結婚という形には届かなかった。それでも、人生は続く。';}
    if(['together','forever'].includes(e.kind)){
      if(s.married&&s.intact&&!success)s.intact=false;
      text=!s.married?'あの子との思い出を胸に、自分の毎日を大切にした。':!s.intact?'ふたりで話し合い、別々の道を歩くことにした。':e.kind==='forever'?'6歳で出会った幼馴染と、80歳の今日も手をつないでいる。':'すれ違いも乗り越えて、ふたりの時間を重ねた。';
    }
  }
  s.history.push({age:GAMES[s.game].ages[s.step-1],title:e.title,choice:o[0],success,p,text});
  s.pending=false;
  if(s.step===GAMES[s.game].ages.length&&s.game==='first')s.done=true;
  return {success,p,text};
}
export function finishWealth(s) {
  if(s.game!=='wealth'||s.done||s.pending||s.step!==GAMES.wealth.ages.length)return null;
  const {outcome,p}=drawOutcome(s);s.endingId=outcome.id;s.endingProbability=p;s.tier=outcome.tier;s.done=true;
  s.history.push({age:32,title:'運命の結末',text:outcomeName(outcome,s.gender)+'。'+outcome.story,success:outcome.group==='wife'});
  return {id:outcome.id,p};
}
export function ending(s) {
  if(!s.done) return null;
  if(s.game==='wealth'){
    const e=outcomeById(s.endingId);if(!e)return null;
    return {id:e.id,title:outcomeName(e,s.gender),subtitle:e.story,detail:'この結末の全体設定割合 '+e.share+'%',share:e.share,p:s.endingProbability,won:e.group==='wife',rare:e.tier>=6};
  }
  const won=s.married&&s.intact;
  return {title:won?'初恋から、一生。':s.married?'それぞれの、新しい道。':s.dating?'初恋は、大切な物語。':s.reunited?'もう一度、出会えた。':'あの日の恋は、宝物。',subtitle:won?'6歳の出会いが、74年の絆になった。':'初恋の記憶とともに、あなたの人生は続く。',detail:won?'結婚してから、別れることなく80歳へ。':s.married?'結婚を経て、別々の未来を選んだ。':'初恋の相手と添い遂げる道には届かなかった。',won,rare:won};
}
