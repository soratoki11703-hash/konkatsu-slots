export const WEALTH_DRAMA_RULES=Object.freeze({step:11,chance:.65});
export const WEALTH_DRAMAS=Object.freeze([
 {id:'stolen',title:'別の人を、選ばれた。',text:'恋人が別の男性を選んでいた。終わった恋を前に、これからの自分はどうする？',femaleText:'恋人が別の女性を選んでいた。終わった恋を前に、これからの自分はどうする？',repairable:false,options:[['気持ちを整理し、立て直す','生活力 +5 / 度胸 +4',{3:5,5:4},0],['新しい世界へ踏み出す','教養 +5 / 愛嬌 +4',{1:5,4:4},0]]},
 {id:'cheated',title:'浮気が、発覚。',text:'信じていた相手の浮気を知った。これからも一緒にいられるか、ふたりの意思を確かめる。',repairable:true,options:[['向き合い、続ける意思を確かめる','愛嬌 +5 / 度胸 +4 · 関係の立て直しに挑む',{4:5,5:4},2],['別れて、自分の未来を選ぶ','生活力 +5 / 度胸 +4 · 次の出会いへ',{3:5,5:4},0]]},
 {id:'parents',title:'その結婚は、認めない。',text:'相手の親から結婚を反対され、距離を置かれてしまった。家族との関係に、ふたりでどう向き合う？',repairable:true,options:[['ふたりの意思を、丁寧に伝える','教養 +5 / 気品 +4 · 理解を求めて話し合う',{1:5,2:4},2],['無理に進めず、このご縁を手放す','生活力 +5 / 度胸 +4 · 次の出会いへ',{3:5,5:4},0]]},
 {id:'rival',title:'恋のライバル、出現。',text:'魅力的な男性が、恋人に急接近。相手の気持ちを決めつけず、これからを話そう。',femaleText:'魅力的な女性が、恋人に急接近。相手の気持ちを決めつけず、これからを話そう。',repairable:true,options:[['自分の気持ちを、まっすぐ伝える','愛嬌 +5 / 度胸 +4 · ふたりの気持ちを確かめる',{4:5,5:4},2],['競い合わず、自分から身を引く','気品 +5 / 生活力 +4 · 次の出会いへ',{2:5,3:4},0]]}
]);
export const dramaById=id=>WEALTH_DRAMAS.find(e=>e.id===id);
export function planWealthDrama(s){
 if(s.freezeHit||!s.partnerOffer||s.relationshipChoice!=='keep')return null;
 if(s.dramaRandom()>=WEALTH_DRAMA_RULES.chance)return null;
 return WEALTH_DRAMAS[Math.floor(s.dramaRandom()*WEALTH_DRAMAS.length)].id;
}
export function wealthDramaEvent(s){
 const e=dramaById(s.dramaId);if(!e||s.dramaResolved)return null;
 return {...e,kind:'drama',title:e.id==='stolen'?(s.gender==='female'?'別の女に、恋人を奪われた。':'別の男に、寝取られた。'):e.title,text:s.gender==='female'&&e.femaleText?e.femaleText:e.text};
}
export function dramaProbability(s,e){
 if(!e.repairable)return 0;
 const skill=e.id==='parents'?(s.values[1]+s.values[2])/200:(s.values[4]+s.values[5])/200;
 return Math.min(.92,Math.max(.2,.30+skill*.45+s.bond*.004));
}
export function resolveWealthDrama(s,e,index){
 s.dramaResolved=true;
 const attempt=e.repairable&&index===0,p=attempt?dramaProbability(s,e):e.repairable?1:0;
 const success=attempt?s.dramaRandom()<p:!e.repairable?false:true;
 const continued=attempt&&success;
 s.relationshipChoice=continued?'keep':'bye';s.relationshipStatus=continued?'continued':e.id==='stolen'?'lost':'separated';
 let text;
 if(e.id==='stolen')text=index===0?'恋人は別の相手のもとへ。自分の暮らしを立て直し、次のご縁へ進むことにした。':'この恋に区切りをつけ、新しい世界での出会いへ歩き出した。';
 else if(!attempt)text='自分の意思でこの関係に区切りをつけ、次の出会いへ進んだ。';
 else if(continued)text=e.id==='parents'?'ふたりの意思が伝わり、家族との関係にも歩み寄りが生まれた。今の相手とのご縁をつないだ。':e.id==='rival'?'気持ちを確かめ合い、ふたりは一緒に進むことを選んだ。今の相手とのご縁をつないだ。':'相手も誠実に向き合い、ふたりの意思で関係を立て直すことを選んだ。';
 else text=e.id==='parents'?'反対の中ですれ違いが重なり、ふたりは別々の道を選んだ。次のご縁へ進もう。':e.id==='rival'?'気持ちは届かず、恋人は別の相手を選んだ。このご縁に区切りをつけ、次の人生へ。':'話し合っても信頼は戻らず、この関係に区切りをつけた。自分の未来を大切にしよう。';
 return {success,p,text,continued,dramaId:e.id};
}
export const dramaImage=(id,gender='male')=>'/assets/love/wealth-drama/'+id+'-'+(gender==='female'?'female':'male')+'.jpg';
