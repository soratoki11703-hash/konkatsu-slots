import {copyMarkup,hintMarkup} from './copy-layout.js?v=20261206-36';
import {paintResultCard,saveResultCard} from './result-card.js?v=20261206-35';
import {WEALTH_ENDINGS,outcomeById,outcomeName,outcomeImage,outcomeProbabilities} from './wealth-endings.js?v=20261206-35';
import {mountInsights} from './insights.js?v=20261206-35';
import {makeRecord} from './insight-data.js?v=20261206-35';
import {createHaptics} from './haptics.js?v=20261206-23';
import {createImpact} from './impact.js?v=20261206-21';
import {buildWealthRail,paintWealthRail} from './rail.js?v=20261206-20';
import {buildWealthReel,startWealthReel,stopWealthReel} from './reels.js?v=20261206-21';
import {GAMES,createLife,spin,choose,eventFor,probability,score,finishWealth,ending} from './engine.js?v=20261206-35';
import {createFx,GOLDS,RAINBOW} from '../fx.js';
import {createCutIn,mountShowcase} from './cutin.js?v=20261206-35';
import {createRush} from './rush.js?v=20261206-35';
import {WEALTH_DRAMAS,WEALTH_DRAMA_RULES,dramaById,dramaImage} from './wealth-drama.js?v=20261206-33';

const $=id=>document.getElementById(id);
const key=document.body.dataset.game, config=GAMES[key];
document.title=config.title+'｜人生スロット';
document.body.classList.add(key);
if(key==='wealth'&&/^(localhost|127\.0\.0\.1)$/.test(location.hostname)){const p=new URLSearchParams(location.search);for(const [query,css] of [['mock-top','--mock-safe-top'],['mock-bottom','--mock-safe-bottom']]){const value=Number(p.get(query));if(value>0&&value<=60)document.documentElement.style.setProperty(css,value+'px');}}
const fx=createFx($('fx'));
let state=null,busy=false,force=null;
let lampTiers=[],rushYears=[];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const cutin=key==='wealth'?createCutIn({reduced}):null;
const rushEffect=key==='wealth'?createRush({reduced}):null;
const impact=key==='wealth'?createImpact($('phone'),fx,{reduced}):null;
const haptics=key==='wealth'?createHaptics():null;
const delay=ms=>new Promise(resolve=>setTimeout(resolve,reduced?Math.min(90,ms):ms));
const storage={get(k,fallback){try{return JSON.parse(localStorage.getItem('love-'+key+'-'+k))??fallback;}catch{return fallback;}},set(k,v){try{localStorage.setItem('love-'+key+'-'+k,JSON.stringify(v));}catch{/* Private mode can still play. */}}};
const recorded=new WeakSet();
const previewParams=new URLSearchParams(location.search);
const isPreview=previewParams.has('demo')||previewParams.has('showcase')||['gold','rainbow','rush','freeze','choice','ending','card'].includes(previewParams.get('phone-preview'));
const insights=key==='wealth'?mountInsights({getState:()=>state,getRecords:()=>storage.get('records-social-v1',[])}):null;
let selectedGender=storage.get('gender','male')==='female'?'female':'male';
const countKey=gender=>key==='wealth'?'count-'+gender:'count';
const livesFor=gender=>storage.get(countKey(gender),key==='wealth'&&gender==='male'?storage.get('count',0):0);
const pct=p=>Math.round(p*100)+'%';
const wealthChoiceImages={
  3:['study-world','friendship-world'],
  5:['university-world','career-world'],
  7:['conversation-world','elegance-world'],
  9:['introduction-world','gala-world'],
  10:['gala-world','introduction-world'],
};
const femalePhotoFocus={
  'study-world':[.46,.33,1.55], 'friendship-world':[.52,.30,1.55],
  'university-world':[.43,.30,1.6], 'career-world':[.48,.33,1.55],
  'conversation-world':[.52,.29,1.55], 'elegance-world':[.31,.29,1.85],
  'gala-world':[.25,.28,2.2], 'introduction-world':[.49,.29,1.55],
};
const malePhotoFocus={
  'study-world':[.5,.32,1.5], 'friendship-world':[.5,.44,1.5],
  'university-world':[.5,.36,1.5], 'career-world':[.5,.37,1.5],
  'conversation-world':[.5,.33,1.5], 'elegance-world':[.5,.32,1.5],
  'gala-world':[.5,.44,1.5], 'introduction-world':[.5,.40,1.5],
};
const choicePhotoDescriptions={
  'study-world':'図書館で本を広げて学ぶ主人公', 'friendship-world':'友人たちと笑顔で過ごす主人公',
  'university-world':'大学のキャンパスに立つ主人公', 'career-world':'明るいオフィスで働く主人公',
  'conversation-world':'交流会で会話を楽しむ主人公', 'elegance-world':'美術館で絵を鑑賞する主人公',
  'gala-world':'華やかなパーティーに訪れた主人公', 'introduction-world':'友人から相手を紹介される主人公',
};
const grade=n=>n>=90?'S':n>=74?'A':n>=55?'B':n>=40?'C':n>=25?'D':n>=15?'E':'F';
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const screen=id=>{document.querySelectorAll('.screen').forEach(el=>el.hidden=el.id!==id);window.scrollTo(0,0);requestAnimationFrame(()=>fx.resize());};
const demo=location.search.includes('demo')&&['localhost','127.0.0.1'].includes(location.hostname);
let announced='';
function notify(text){$('toast').textContent=text;clearTimeout(announced);announced=setTimeout(()=>$('toast').textContent='',2600);}
function celebrate(tier=5){fx.rain(tier===6?RAINBOW:GOLDS,reduced?15:65);$('phone').classList.remove('celebrate');void $('phone').offsetWidth;$('phone').classList.add('celebrate');}

if($('kicker'))$('kicker').textContent=config.kicker;
$('title').innerHTML=key==='first'?'初恋から、<br><em>一生。</em>':'玉の輿<br><em>スロット</em>';
if(key==='wealth'){
  $('title').setAttribute('aria-label','玉の輿スロット');
  $('title').innerHTML='<img class="japan-title-art" src="/assets/love/japan-title.png" alt="" aria-hidden="true" fetchpriority="high">';
}
$('subtitle').textContent=config.subtitle;
$('intro').textContent=key==='first'?'出会い、再会、告白、結婚。その先まで。\nあの子と歩む75年を、6つのスロットで。':'自分を磨き、憧れの世界へ。\n名家・経営者・専門家とのご縁をつかもう。';
$('goal').textContent=config.goal;
$('partnerField').hidden=key!=='first';
$('name').value=storage.get('name','');$('partner').value=storage.get('partner','');
$('lifeCount').textContent=livesFor(selectedGender)+1+'回目の人生';
if(key==='wealth'){
  document.querySelectorAll('input[name="protagonist"]').forEach(input=>{
    input.checked=input.value===selectedGender;
    input.addEventListener('change',()=>{
      selectedGender=input.value==='female'?'female':'male';storage.set('gender',selectedGender);
      $('lifeCount').textContent=livesFor(selectedGender)+1+'回目の人生';
    });
  });
}
$('preview').innerHTML=config.stats.map((name,i)=>`<div class="mini-reel"><span>${name}</span><b>${['+3','+7','+2','+5','+15','+1'][i]}</b></div>`).join('');
$('aboutText').textContent=key==='first'?'5歳から80歳まで16回まわし、初恋の相手との再会・交際・結婚・夫婦生活の節目を迎えます。選択で6つの力と絆が育ち、節目の成功率が変わります。結婚後に別れると「添い遂げる」結末には届きません。':'6歳から32歳まで12回まわし、25種類の結末を目指します。6つの魅力と選択で相手との相性が変化。26歳で相手がいると、添い遂げるか次の出会いへ進むかを選べます。フリーズなら最上位の結末が確定。確率ボタンで全体の設定割合と現在の当選確率を確認できます。';
$('about').addEventListener('click',()=>$('aboutDialog').showModal());
if(key==='wealth')$('aboutText').textContent+='30歳で交際が続いていると、寝取られ・浮気・親の反対・ライバル出現の波乱が起こることも。向き合うか次の出会いへ進むかを選び、結果が最後のご縁に反映されます。';
$('closeAbout').addEventListener('click',()=>$('aboutDialog').close());
$('entry').addEventListener('submit',e=>{
  e.preventDefault();if(busy)return;
  const name=$('name').value.trim()||'あなた',partner=$('partner').value.trim()||'あの子';
  storage.set('name',name);storage.set('partner',partner);
  state=createLife(key,{name,partner,gender:selectedGender});
  $('play').dataset.gender=state.gender;
  $('reels').innerHTML=config.stats.map((label,i)=>key==='wealth'?buildWealthReel(label,state.values[i]):`<div class="reel" data-tier="0"><header><span>${label}</span><small class="grade">F</small></header><div class="window"><div class="strip"><b>+0</b><b>+3</b><b>+7</b><b>+2</b><b>+15</b><b>+0</b><b>+3</b><b>+7</b><b>+2</b><b>+15</b></div><b class="gain">?</b></div><footer><span>いまの力</span><strong class="value">${state.values[i]}</strong></footer><div class="gauge"><i></i></div></div>`).join('');
  lampTiers=[];rushYears=[];
  $('rail').classList.toggle('reference-rail',key==='wealth');
  $('rail').innerHTML=key==='wealth'?buildWealthRail():config.ages.map(age=>`<i title="${age}歳"></i>`).join('');
  $('finishButton').hidden=true;$('spin').hidden=false;$('spin').disabled=false;$('story').textContent=key==='first'?`${state.partner}に、初めて出会った日。`:'新しい人生が、いま始まる。';
  render();screen('play');
});
function render(){
  const next=Math.min(state.step,config.ages.length-1);
  $('age').textContent=config.ages[next];$('scene').textContent=config.scenes[next];
  $('player').textContent=state.name+(key==='first'?' × '+state.partner:'の人生');
  $('progress').textContent=state.step+' / '+config.ages.length;
  $('metricLabel').innerHTML=key==='first'?'ふたりの絆':'婚活<br>偏差値';
  $('metric').textContent=key==='first'?state.bond:score(state);
  $('relationship').textContent=key==='wealth'?(state.freezeHit?'最上位の結末確定':state.partnerOffer?'大切な相手とのご縁':'出会いの準備中'):state.married?(state.intact?'初恋の相手と夫婦':'それぞれの道へ'):state.dating?'初恋の相手と恋人':state.reunited?'初恋の相手と再会':'あの日の思い出';
  if(key==='wealth')paintWealthRail($('rail'),state.step,lampTiers,rushYears);
  else [...$('rail').children].forEach((el,i)=>{el.classList.toggle('passed',i<state.step);el.classList.toggle('current',i===state.step);});
  [...$('reels').children].forEach((el,i)=>{el.querySelector('.value').textContent=state.values[i];el.querySelector('.grade').textContent=grade(state.values[i]);el.querySelector('.gauge i').style.width=state.values[i]+'%';});
  $('spinLabel').textContent=key==='wealth'?'回す':state.step===0?'最初の1年を回す':'次の時間を回す';
  if(rushEffect)rushEffect.update(state.rush>0);
  else{$('rush').hidden=state.rush===0;$('rush').textContent='ときめきRUSH';}
}
async function spinYear(){
  if(busy)return;if(!state||state.pending||state.done)return;
  if(haptics)haptics.tap();
  busy=true;if(insights)insights.setBusy(true);$('spin').disabled=true;$('spin').setAttribute('aria-busy','true');
  const wasRush=state.rush>0,previousScore=score(state);
  const result=spin(state,force);force=null;
  if(!result){unlock();return;}
  if(wasRush&&!result.rush&&rushEffect)await rushEffect.end();
  if(key==='wealth'){lampTiers[state.step-1]=Math.max(...result.tiers);rushYears[state.step-1]=result.rush>0;}
  const reels=[...$('reels').children];
  reels.forEach(el=>{el.classList.remove('landed');el.classList.add('spinning');el.dataset.tier='0';if(key==='wealth')startWealthReel(el);});
  $('story').textContent=result.freeze?'時が止まる。そして、運命が動き出す。':state.rush?'チャンス到来。いつもより大きく伸びる予感。':'6つのスロットが、未来をつくる。';
  if(rushEffect){rushEffect.update(state.rush>0);if(!wasRush&&result.rush>0){if(haptics)haptics.rush();await rushEffect.play();}}
  if(result.freeze){if(haptics)haptics.freeze();$('phone').classList.add('freeze');if(cutin)await cutin.play('freeze');else await delay(1000);$('phone').classList.remove('freeze');}
  await delay(550);
  if(cutin&&!result.freeze&&Math.max(...result.tiers)>=5)await cutin.play(result.tiers.includes(6)?'rainbow':'gold');
  for(let i=0;i<6;i++){
    const el=reels[i],tier=result.tiers[i];
    if(key==='wealth'&&i===5&&tier>=5&&!reduced){el.querySelector('.win').classList.add('slow','reach');await delay(420);}
    if(tier>=5){$('story').textContent=tier===6?'虹のきらめき。運命の大チャンス！':'金のきらめき。特別な成長！';await delay(550);}
    el.classList.remove('spinning');el.classList.add('landed');el.dataset.tier=tier;if(key==='wealth'){stopWealthReel(el,tier,result.gains[i]);const value=el.querySelector('.value');value.textContent=state.values[i];value.classList.remove('bump');void value.offsetWidth;value.classList.add('bump');el.querySelector('.grade').textContent=grade(state.values[i]);el.querySelector('.gauge i').style.width=state.values[i]+'%';}else el.querySelector('.gain').textContent='+'+result.gains[i];
    if(impact)impact.land(el,tier);if(haptics)haptics.land(tier);
    if(tier>=5)celebrate(tier);await delay(tier>=5?420:140);
  }
  render();if(impact)impact.score(score(state)-previousScore);await delay(350);
  const event=eventFor(state);
  if(event)showEvent(event);else if(state.step===config.ages.length)await finish();
  else $('story').textContent='少し成長した。次の時間へ進もう。';
  unlock();
}
function unlock(){busy=false;if(insights)insights.setBusy(false);$('spin').disabled=false;$('spin').setAttribute('aria-busy','false');}
$('spin').addEventListener('click',spinYear);
document.addEventListener('keydown',e=>{if(e.code==='Space'&&!$('play').hidden&&!$('eventDialog').open&&!$('aboutDialog').open&&!document.querySelector('dialog[open]')&&e.target.tagName!=='BUTTON'&&e.target.tagName!=='INPUT'){e.preventDefault();spinYear();}});

function fitChoicePhoto(img){
  if(img.classList.contains('drama-photo'))return;
  if(!img.naturalWidth||!img.naturalHeight)return;
  const media=img.parentElement,w=media.clientWidth,h=media.clientHeight;if(!w||!h)return;
  const x=Number(img.style.getPropertyValue('--face-x'))||.5,y=Number(img.style.getPropertyValue('--face-y'))||.35;
  const zoom=(parseFloat(img.style.getPropertyValue('--photo-zoom'))||150)/100;
  const scale=Math.max(w*zoom/img.naturalWidth,w/(2*x*img.naturalWidth),w/(2*(1-x)*img.naturalWidth),h/(2*y*img.naturalHeight),h/(2*(1-y)*img.naturalHeight));
  img.style.width=img.naturalWidth*scale+'px';
}
const choicePhotoObserver=typeof ResizeObserver==='function'?new ResizeObserver(entries=>entries.forEach(e=>{const img=e.target.querySelector('img');if(img)fitChoicePhoto(img);})):null;
function showEvent(e){
  const invitation=key==='wealth'&&state.step===10;
  const drama=e.kind==='drama';
  $('eventDialog').dataset.scene=drama?'drama':invitation?'invitation':'choice';
  $('eventAge').textContent=config.ages[state.step-1]+(invitation?'歳のあなたへ':'歳の分かれ道');$('eventTitle').innerHTML=copyMarkup(e.title);
  $('eventText').textContent=e.text.replaceAll('あの子',state.partner);
  $('eventChoices').innerHTML=e.options.map((o,i)=>{
    if(drama)return `<button class="choice choice--photo" data-option="${i}"><span class="choice-media"><img class="choice-photo drama-photo" src="${dramaImage(i===0?e.id:'future',state.gender)}" alt="${escape(i===0?e.title:'新しい未来へ進む場面')}" decoding="async"></span><span class="choice-body"><b>${copyMarkup(o[0])}</b><small>${hintMarkup(o[1])}</small><span class="choice-hint">この道へ ↗</span></span></button>`;
    const picture=key==='wealth'?wealthChoiceImages[state.step]?.[i]:null;
    const suffix=state.gender==='male'?'-male':'';
    const [x,y,zoom]=(state.gender==='male'?malePhotoFocus:femalePhotoFocus)[picture]||[.5,.35,1.5];
    const photo=picture?`<span class="choice-media"><img class="choice-photo" style="--face-x:${x};--face-y:${y};--photo-zoom:${zoom*100}%" src="/assets/love/choices/${picture}${suffix}.jpg" alt="${choicePhotoDescriptions[picture]}" decoding="async"></span>`:'';
    return `<button class="choice${picture?' choice--photo':''}" data-option="${i}">${photo}<span class="choice-body"><b>${copyMarkup(o[0])}</b><small>${hintMarkup(o[1])}</small><span class="choice-hint">この道へ ↗</span></span></button>`;
  }).join('');
  $('eventResult').hidden=true;$('eventNext').hidden=false;$('eventNext').disabled=true;
  const p=probability(state,e);$('eventProbability').textContent=key==='first'&&p<1?(p===0?'ここまでの人生を振り返る節目です':'選択前の成功率 '+pct(p)+' · 選択による成長で変化します'):e.kind==='commitment'?'選択によって、最後の結末の確率が変わります':'選んだ力が、あなたの未来に加わります';
  if(drama)$('eventProbability').textContent=e.repairable?'向き合う場合の選択前成功率 '+pct(p)+' · 選択で成長してから抽選':'この恋に区切りをつけ、次のご縁へ進みます';
  $('eventDialog').showModal();
  if(key==='wealth'){if(choicePhotoObserver)choicePhotoObserver.disconnect();$('eventChoices').querySelectorAll('img').forEach(img=>{img.addEventListener('load',()=>fitChoicePhoto(img),{once:true});fitChoicePhoto(img);if(choicePhotoObserver)choicePhotoObserver.observe(img.parentElement);});}
}
$('eventDialog').addEventListener('cancel',e=>e.preventDefault());
$('eventChoices').addEventListener('click',e=>{
  const button=e.target.closest('[data-option]');if(!button||!state.pending)return;
  const result=choose(state,Number(button.dataset.option));if(!result)return;if(haptics)haptics.choice();
  [...$('eventChoices').children].forEach(el=>{el.disabled=true;el.classList.toggle('selected',el===button);});
  $('eventResult').hidden=key==='wealth'&&!result.dramaId;$('eventResult').textContent=result.text.replaceAll('あの子',state.partner);$('story').textContent=$('eventResult').textContent;
  $('eventProbability').textContent=key==='wealth'?'':result.p<1?'この選択でのゲーム内成功率 '+pct(result.p):'選択した力が育ちました';
  if(result.dramaId)$('eventProbability').textContent=result.continued?'今の相手とのご縁が、続いていきます':'この恋に区切りをつけ、次のご縁へ進みます';
  $('eventNext').disabled=false;$('eventNext').focus();render();if(result.success&&state.married&&state.intact)celebrate(5);
});
$('eventNext').addEventListener('click',async()=>{$('eventDialog').close();if(state.step===config.ages.length){busy=true;await finish();unlock();}else $('spin').focus();});
async function finish({previewOutcome=null}={}){
  if(rushEffect?.active)await rushEffect.end();
  $('spin').hidden=true;
  if(key==='wealth'){
    const selected=finishWealth(state);if(!selected)return;
    if(isPreview&&previewOutcome){const e=outcomeById(previewOutcome);if(e){state.endingId=e.id;state.tier=e.tier;selected.id=e.id;state.history.at(-1).text=outcomeName(e,state.gender)+'。'+e.story;}}
    const photo=new Image();photo.src=outcomeImage(outcomeById(selected.id),state.gender);const photoReady=typeof photo.decode==='function'?photo.decode().catch(()=>{}):Promise.resolve();
    const panel=$('ladderPanel');panel.hidden=false;panel.dataset.phase='waiting';panel.showModal();
    panel.dataset.tier=state.tier;
    $('ladder').innerHTML='<div class="fate-doors" aria-hidden="true"></div><div class="fate-waiting"><span>あなたが磨いてきた、その先に。</span><p role="status">最後のご縁が<br>いま、明らかに。</p><i aria-hidden="true"></i></div>';
    await Promise.all([delay(1400),photoReady]);
    const outcome=outcomeById(selected.id),title=outcomeName(outcome,state.gender);
    const headline=title.endsWith('と結婚')?`<span class="fate-target">${escape(title.slice(0,-3)).replace('医療グループの理事長','医療グループの<wbr>理事長')}</span><span class="fate-vow">と結婚</span>`:copyMarkup(title);
    $('ladder').innerHTML=`<figure class="fate-photo"><img src="${outcomeImage(outcome,state.gender)}" alt="結末の暮らしをイメージした画像"></figure><div class="fate-content"><span class="fate-category">${outcome.tier>=6?'特別なご縁':outcome.group==='wife'?'ふたりで始まる、新しい暮らし':'あなたの人生は、ここから'}</span><p class="fate-title">${headline}</p><p class="fate-description">${outcome.story}</p><div class="fate-meta"><span>この結末の設定割合</span><strong>${outcome.share}<small>%</small></strong></div></div>`;
    panel.dataset.phase='revealed';$('story').textContent=title;
    if(outcome.tier>=5)celebrate(outcome.tier>=6?6:5);
    await delay(1000);$('finishButton').hidden=false;$('finishButton').focus();
  }else showResult();
}
$('finishButton').addEventListener('click',()=>{if(busy)return;if(key==='wealth')$('ladderPanel').close();showResult();});
if(key==='wealth')$('ladderPanel').addEventListener('cancel',e=>e.preventDefault());
function showResult(options={}){
  if(rushEffect)rushEffect.update(false);
  const preview=options.preview===true||isPreview;
  const result=ending(state);if(!result)return;
  const save=!preview&&!recorded.has(state);const count=livesFor(state.gender)+(save?1:0);if(save){recorded.add(state);storage.set(countKey(state.gender),count);if(key==='wealth'){const records=storage.get('records-social-v1',[]);storage.set('records-social-v1',[makeRecord(state),...(Array.isArray(records)?records:[])].slice(0,100));}}$('lifeCount').textContent=livesFor(state.gender)+1+'回目の人生';
  if(key==='wealth'){
    const outcome=outcomeById(state.endingId);
    $('endingImage').src=outcomeImage(outcome,state.gender);
    $('endingImage').alt=result.title+'の暮らしをイメージした画像';
    $('endingCaption').textContent=result.title;
    $('resultCard').dataset.tier=state.tier;
  }
  $('resultCard').dataset.won=result.won;$('resultKicker').textContent=key==='wealth'?config.title:config.kicker;$('resultName').textContent=state.name+(key==='first'?' ＆ '+state.partner:'');
  $('resultTitle').textContent=result.title;$('resultSubtitle').textContent=result.subtitle;$('resultDetail').textContent=result.detail;$('resultCount').textContent=preview?'結末プレビュー':count+'回目の人生';
  $('resultMetricLabel').textContent=key==='first'?'ふたりの絆':'婚活偏差値';$('resultMetric').textContent=key==='first'?state.bond:score(state);
  $('resultStats').innerHTML=config.stats.map((name,i)=>`<div><span>${name}</span><b>${state.values[i]}</b><small>${grade(state.values[i])}</small></div>`).join('');
  if(key==='wealth')paintResultCard(state,config,{nextLife:livesFor(state.gender)+1});
  $('history').innerHTML=state.history.map(h=>`<li><small>${h.age}歳</small><div><b>${escape(h.title)}</b><p>${escape(h.text.replaceAll('あの子',state.partner))}</p></div></li>`).join('');
  $('copyResult').textContent='結果をコピー';if($('result'))$('result').scrollTop=0;if($('result')?.querySelector('.res-scroll'))$('result').querySelector('.res-scroll').scrollTop=0;if(key==='wealth'&&$('ladderPanel').open)$('ladderPanel').close();$('ladderPanel').hidden=true;screen('result');if(result.won){celebrate(result.rare?6:5);}
}
if($('saveResult'))$('saveResult').addEventListener('click',async()=>{const button=$('saveResult');if(!state?.done||button.disabled)return;button.disabled=true;button.textContent='画像を作成中…';try{await saveResultCard(state,config,{life:$('resultCount').textContent});}catch{notify('画像を保存できませんでした。もう一度お試しください。');}finally{button.disabled=false;button.textContent='画像を保存';}});
$('again').addEventListener('click',()=>{if(busy)return;state=null;screen('start');$('startButton').focus();});
$('copyResult').addEventListener('click',async()=>{
  const r=ending(state),text=`【${config.title}】${state.name}${key==='first'?' ＆ '+state.partner:''}\n${r.title}\n${r.subtitle}\n${r.detail}\n${config.stats.map((n,i)=>n+' '+state.values[i]).join(' / ')}`;
  try{await navigator.clipboard.writeText(text);$('copyResult').textContent='コピーしました';}catch{notify('このブラウザではコピーできませんでした。');}
});
if(demo){
  $('demo').hidden=false;
  $('demo').insertAdjacentHTML('beforeend','<button data-force="rush">RUSH</button><button data-preview="encounter">最後の出会い</button><button data-preview="invitation">招待状を見る</button>');
  $('demo').addEventListener('click',async e=>{
    if(busy||!state||state.pending)return;
    if(e.target.dataset.preview==='invitation'&&key==='wealth'){
      state=createLife(key,{name:state.name,partner:state.partner,gender:selectedGender});
      while(state.step<10){spin(state);if(state.pending&&state.step<10)choose(state,0);}
      render();showEvent(eventFor(state));return;
    }
    if(e.target.dataset.preview==='encounter'&&key==='wealth'){
      while(state.step<config.ages.length){spin(state);if(state.pending)choose(state,0);}
      render();busy=true;await finish();unlock();return;
    }
    const f=e.target.dataset.force;if(!f)return;
    force=f==='freeze'||f==='rush'?f:Number(f);
    notify('次のスロットに'+e.target.textContent+'を設定しました');
  });
}

// A dedicated live viewing mode, separate from game outcomes.
if(cutin&&new URLSearchParams(location.search).has('showcase')){
  const showcase=mountShowcase(cutin,{rush:rushEffect});
  $('startButton').click();
  const endingPicker=document.createElement('label');endingPicker.className='ending-picker';
  endingPicker.innerHTML='<span>結末の画像を見る</span><select aria-label="結末の画像を選ぶ"><option value="">結末を選んでプレビュー</option>'+WEALTH_ENDINGS.map(t=>`<option value="${t.id}">${outcomeName(t,selectedGender)}</option>`).join('')+'</select>';
  showcase.panel.appendChild(endingPicker);
  const dramaPicker=document.createElement('label');dramaPicker.className='ending-picker';
  dramaPicker.innerHTML='<span>恋の波乱を見る</span><select aria-label="波乱イベントを選ぶ"><option value="">波乱の分岐をプレビュー</option>'+WEALTH_DRAMAS.map(e=>`<option value="${e.id}">${e.title}</option>`).join('')+'</select>';showcase.panel.appendChild(dramaPicker);
  function previewDrama(id){
    showcase.stop();state=createLife(key,{name:$('name').value.trim()||'あなた',gender:selectedGender});
    while(state.step<WEALTH_DRAMA_RULES.step){spin(state);if(state.pending&&state.step<WEALTH_DRAMA_RULES.step)choose(state,0);}
    state.freezeHit=false;state.partnerOffer='office';state.relationshipChoice='keep';state.dramaId=id;state.dramaResolved=false;state.pending=true;
    render();showEvent(eventFor(state));
  }
  dramaPicker.querySelector('select').addEventListener('change',e=>{if(dramaById(e.target.value))previewDrama(e.target.value);});
  if(previewParams.get('showcase')==='drama'){const id=dramaById(previewParams.get('drama'))?.id||'parents';dramaPicker.querySelector('select').value=id;previewDrama(id);}
  function previewEnding(id,reveal=false){
    showcase.stop();state=createLife(key,{name:$('name').value.trim()||'あなた',gender:selectedGender});
    while(state.step<config.ages.length){spin(state);if(state.pending)choose(state,0);}
    if(reveal){render();busy=true;finish({previewOutcome:id}).finally(unlock);return;}
    finishWealth(state);const outcome=outcomeById(id);state.endingId=id;state.tier=outcome.tier;state.endingProbability=outcomeProbabilities(state)[WEALTH_ENDINGS.indexOf(outcome)];
    state.history[state.history.length-1].text=outcomeName(outcome,state.gender)+'。'+outcome.story;
    showResult({preview:true});
  }
  endingPicker.querySelector('select').addEventListener('change',e=>{if(e.target.value!=='')previewEnding(e.target.value);});
  if(new URLSearchParams(location.search).get('showcase')==='endings'){const requested=new URLSearchParams(location.search).get('ending'),id=outcomeById(requested)?requested:'actress';endingPicker.querySelector('select').value=id;previewEnding(id);}
  if(previewParams.get('showcase')==='reveal')previewEnding(outcomeById(previewParams.get('ending'))?.id||'actress',true);
  if(new URLSearchParams(location.search).get('showcase')==='auto')setTimeout(()=>showcase.cycle(),1000);
}


// Local device preview starts a real new life without recording an ending.
if(key==='wealth'&&/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&new URLSearchParams(location.search).has('phone-preview')&&!new URLSearchParams(location.search).has('showcase')){
  $('startButton').click();const preview=new URLSearchParams(location.search).get('phone-preview');
  if(['gold','rainbow','rush','freeze'].includes(preview)){force=preview==='gold'?5:preview==='rainbow'?6:preview;setTimeout(spinYear,650);}
  if(preview==='card'){while(state.step<config.ages.length){spin(state);if(state.pending)choose(state,0);}finishWealth(state);const e=outcomeById(new URLSearchParams(location.search).get('ending'))||WEALTH_ENDINGS[0];state.endingId=e.id;state.tier=e.tier;state.endingProbability=outcomeProbabilities(state)[WEALTH_ENDINGS.indexOf(e)];state.history[state.history.length-1].text=outcomeName(e,state.gender)+'。'+e.story;render();showResult({preview:true});}
  if(preview==='ending'){while(state.step<config.ages.length){spin(state);if(state.pending)choose(state,0);}render();busy=true;finish({previewOutcome:previewParams.get('ending')}).finally(unlock);}
  if(preview==='choice'){while(state.step<3){spin(state);if(state.pending&&state.step<3)choose(state,0);}render();showEvent(eventFor(state));}
}
