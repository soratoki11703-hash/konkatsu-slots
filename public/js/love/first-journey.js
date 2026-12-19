export const FIRST_REGIONS=Object.freeze({
 city:{name:'都会',short:'桜並木の街',description:'駅前の公園、別々の通学路、忙しい大人の毎日。',stage:'city-stage',memory:'memory-city',school:'school-city',forever:'forever-city',date:'/assets/love/first-journey/choice-dating-city-1.jpg',wedding:'/assets/love/first-journey/choice-marriage-city-0.jpg'},
 country:{name:'田舎',short:'田んぼ道のふるさと',description:'小さな学校、夏祭り、離れても帰りたくなる場所。',stage:'country-stage',memory:'memory-country',school:'school-country',forever:'forever-country',date:'/assets/love/first-journey/choice-dating-country-1.jpg',wedding:'/assets/love/first-journey/choice-marriage-country-0.jpg'}
});
export const firstAsset=id=>'/assets/love/first-journey/'+id+(/^(choice-|independent-\d)|^romance-burst$/.test(id)?'.jpg':'.png');
export const firstRegion=s=>FIRST_REGIONS[s.hometown]||FIRST_REGIONS.city;
export const firstEndingId=s=>s.married&&s.intact?'forever':s.married?'parted':s.dating?'precious':s.reunited?'friend':'memory';
export const FIRST_ENDINGS=Object.freeze([
 {id:'forever',title:'幼馴染と、一生。',tier:7,story:'6歳の出会いから74年。80歳の今日も、手をつないでいる。'},
 {id:'parted',title:'それぞれの、新しい道。',tier:0,story:'結婚を経て、話し合い、別々の未来を選んだ。'},
 {id:'precious',title:'初恋は、大切な物語。',tier:2,story:'恋人として過ごした日々が、人生の大切な思い出になった。'},
 {id:'friend',title:'もう一度、出会えた。',tier:1,story:'再会した幼馴染は、大切な友人として心に残った。'},
 {id:'memory',title:'あの日の恋は、宝物。',tier:0,story:'小学校の思い出を胸に、自分らしい未来を歩いていく。'}
]);
export function firstEnding(s,shares={}){
 const e=FIRST_ENDINGS.find(e=>e.id===firstEndingId(s)),region=firstRegion(s);
 return {...e,name:e.title,femaleName:e.title,group:e.id==='forever'?'wife':'single',share:shares[s.hometown]?.[e.id]||0,image:e.id==='forever'?firstAsset(region.forever):e.id==='parted'?firstAsset('parted'):e.id==='precious'?region.date:e.id==='friend'?firstAsset(region.school):firstAsset('independent'),metricLabel:'絆偏差値',shareLabel:'参考プレイでの出現率',age:80,frame:firstAsset('romance-frame')};
}
export const FIRST_CUTINS=Object.freeze(Object.fromEntries([['gold','恋の予感！'],['rainbow','絆がつながる！'],['freeze','運命の再会！']].map(([kind,text])=>[kind,{text,src:firstAsset('cutin-'+kind)}])));
export function firstChoiceImages(s,event){
 const region=s.hometown==='country'?'country':'city';
 const independent=(event.kind==='dating'&&!s.reunited)||(event.kind==='marriage'&&!s.dating)||(['together','forever'].includes(event.kind)&&(!s.married||!s.intact));
 if(independent){const age=s.step>=16?80:s.step>=14?55:s.step>=12?38:22;return [firstAsset('independent-'+age),firstAsset('independent-'+age+'-next')];}
 const kind=event.kind==='together'?(s.step>=14?'together55':'together38'):event.kind;
 return [0,1].map(option=>firstAsset('choice-'+kind+'-'+region+'-'+option));
}
export function firstRailMarkup(){return [['幼稚園・小学校',4],['青春',2],['大人',4],['ふたりの道',6]].map(([label,n])=>`<div class="grp" style="flex:${n}"><div class="lamps">${'<i class="lamp"><i class="lf"></i><i class="lr"></i></i>'.repeat(n)}</div><span class="glabel">${label}</span></div>`).join('');}
export function firstScene(s,ages){const age=ages[Math.min(s.step,ages.length-1)],r=firstRegion(s);if(age===5)return r.name+'の幼稚園。まだ知らない、これからの出会い。';if(age===6)return '小学校入学。幼馴染になる、あの子と出会う。';if(age<20)return r.short+'で重ねる、幼馴染との思い出。';return s.married?(s.intact?'ふたりで重ねる、いつもの時間。':'別々の道でも、人生はつづく。'):s.dating?'幼馴染から、恋人へ。これからの未来を考える。':s.reunited?'再会から始まる、新しい物語。':'大切な思い出と、自分らしい毎日。';}
