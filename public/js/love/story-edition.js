import {Story} from './story.js?v=anime-1';
import {paintPostcard} from './story-postcard.js?v=honki-1';
import {createStoryDialog} from './story-choices.js?v=anime-1';
import {art} from './story-art.js?v=20261217-2';

import {paintResultCard as paintSlotCard} from './result-card.js?v=anime-1';
// 元の画面と演出。HTML版とHosting版は同じ処理を使う。
import {buildWealthRail,paintWealthRail} from './rail.js?v=20261206-20';
import {buildWealthReel,startWealthReel,stopWealthReel} from './reels.js?v=20261206-21';
import {createHaptics} from './haptics.js?v=20261206-23';
import {createStorySound} from './story-sound.js?v=prize-2';
import {createCutIn,mountShowcase} from './cutin.js?v=anime-1';
import {createRush} from './rush.js?v=sound-1';
import {createFx,GOLDS,RAINBOW} from '../fx.js';
import {createImpact} from './impact.js?v=20261206-21';

// 結末画像を待たずにタイトル画面を操作できるようにする。
const illustrations = (document.body.dataset.game === 'first'
  ? import('./ending-first.js') : import('./ending-wealth.js'))
  .then(module => module.default, () => ({}));
async function finalArt(s) {
  const images = await illustrations;
  return images[s.end.id] || 'data:image/svg+xml;charset=utf-8,' +
    encodeURIComponent(art(s.game, 'ending', s.step, s.region === 'country', s.end.group));
}

function createAdapter({img=path=>path,menu=false,intent=""}={}){
 const game=document.body.dataset.game,first=game==='first',cfg=Story.games[game];
 const $=id=>document.getElementById(id),phone=$('phone'),play=$('play');
 const prefers=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const wait=n=>new Promise(resolve=>setTimeout(resolve,prefers?Math.min(90,n):n));
 document.body.classList.add('wealth');
 document.title=cfg.title+'｜人生スロット';
 const asset='/assets/love/first-journey/';
 const fx=createFx($('fx')),vib=createHaptics();
 const sound=createStorySound();
 for(const el of [$('entry'),play.querySelector('.age-line'),$('eventDialog').querySelector('.event-meta'),$('ladderPanel')])sound.control(el);
 const cutin=createCutIn({reduced:prefers,onPlay:sound.special});
 const rush=createRush({reduced:prefers,onPlay:sound.special,logo:img(first?asset+'moteki-logo.png':'/assets/love/japan-moteki-logo.png')});
 // 光の粒で描画を始め、最初のフレーム時刻が確定してから輪を追加する。
 // 開始時刻より古いフレームで半径が負になり、描画が止まるのを防ぐ。
 const impact=createImpact(phone,{
   burst:fx.burst,
   ring(...args){requestAnimationFrame(()=>{if(!play.hidden)fx.ring(...args);});}
 },{reduced:prefers});
 const rankButtons=[...phone.querySelectorAll('.slot-tools [data-insight]')];
 const screen=name=>{
   for(const n of phone.querySelectorAll('.screen'))n.hidden=n.id!==name;
   requestAnimationFrame(()=>fx.resize());
 };
 const grade=n=>['F','E','D','C','B','A','S'][[15,25,40,55,74,90].filter(v=>n>=v).length];
 const input=k=>document.querySelector('input[name="'+k+'"]:checked')?.value;
 let lamps=[],runs=[],score=0,spinning=false,previewing=false;
 let showcase=null,actionsRef=null;
 const dialog=createStoryDialog(img, i=>actionsRef.pick(i), ()=>actionsRef.next());
 function paintValues(s){
   [...$('reels').children].forEach((row,i)=>{
     row.querySelector('.value').textContent=s.values[i];row.querySelector('.grade').textContent=grade(s.values[i]);row.querySelector('.gauge i').style.width=s.values[i]+'%';
   });
 }
 function render(s){
   const index=Math.min(s.step-(s.pending?1:0),cfg.ages.length-1);
   $('age').textContent=cfg.ages[index];$('player').textContent=s.player+(first?' × '+s.partner+' / '+(s.region==='country'?'田舎':'都会'):'の人生');
   $('scene').textContent=Story.scene(s).replaceAll('あの子',()=>s.partner);
   $('progress').textContent=s.step+' / '+cfg.ages.length;
   $('relationship').textContent=Story.relation[s.rel]||'';
   $('metricLabel').innerHTML=first?'絆<br>偏差値':'婚活<br>偏差値';
   score=Story.score(s);$('metric').textContent=score;
   paintValues(s);paintWealthRail($('rail'),s.step,lamps,runs);
   rush.update(s.rush>0);
 }
 function home(n,p){
   sound.stopWheel();
   screen('start');rush.update(false);phone.classList.remove('celebrate','freeze');fx.clear();$('start').scrollTop=0;
   $('lifeCount').textContent=(n+1)+'回目の人生';
   if(!p)return; // 遊び方・結末一覧から戻った時は入力中の内容を残す。
   $('name').value=p.player||'';$('partner').value=p.partner||'';
   for(const r of document.querySelectorAll('input[name="protagonist"]'))r.checked=r.value===(p.gender||'male');
   for(const r of document.querySelectorAll('input[name="hometown"]'))r.checked=r.value===(p.region||'city');
   document.body.dataset.hometown=input('hometown')||'city';
 }
 function enter(s){
   lamps=[];runs=[];play.dataset.gender=s.gender;
   rankButtons.forEach(b=>b.disabled=false);$('spin').setAttribute('aria-busy','false');
   $('reels').innerHTML=cfg.stats.map((label,i)=>buildWealthReel(label,s.values[i])).join('');
   $('rail').className='rail reference-rail';
   if(first){
     $('rail').innerHTML=[['幼稚園・小学校',4],['青春',2],['大人',4],['ふたりの道',6]].map(([label,n])=>`<div class="grp" style="flex:${n}"><div class="lamps">${'<i class="lamp"><i class="lf"></i><i class="lr"></i></i>'.repeat(n)}</div><span class="glabel">${label}</span></div>`).join('');
   }else $('rail').innerHTML=buildWealthRail();
   $('spin').hidden=false;$('spin').disabled=false;$('story').textContent=cfg.intro;
   screen('play');render(s);$('spin').focus({preventScroll:true});
 }
 function bind(actions){
   actionsRef=actions;
   $('title').setAttribute('aria-label',cfg.title);
   const logo=new Image();logo.className='japan-title-art';logo.alt=cfg.title;logo.src=img(first?asset+'first-title.png':'/assets/love/japan-title.png');
   logo.onerror=()=>{$('title').textContent=cfg.title;};$('title').replaceChildren(logo);
   $('subtitle').textContent=cfg.tagline;$('intro').textContent=cfg.intro;
   $('goal').textContent='全'+cfg.ages.length+'回転・'+Story.periods[game].length+'回の最重要選択で変わる、'+Story.catalogue(game).length+'の結末。';
   $('preview').innerHTML=cfg.stats.map((v,i)=>`<div class="mini-reel"><span>${v}</span><b>+${[3,7,2,5,15,1][i]}</b></div>`).join('');
   $('partnerField').hidden=!first;
   $('start').querySelector('.disclaimer').textContent='ゲーム内の架空の物語です。名前とプレイ記録はこのブラウザにだけ保存されます。';
   $('entry').onsubmit=e=>{e.preventDefault();actions.start({player:$('name').value,partner:$('partner').value,gender:input('protagonist'),region:input('hometown')});};
   for(const n of document.querySelectorAll('input[name="hometown"]'))n.onchange=()=>document.body.dataset.hometown=input('hometown');
   $('spin').onclick=actions.spin;$('about').onclick=()=>actions.info('rules');
   rankButtons.forEach(b=>b.onclick=()=>actions.info(b.dataset.insight==='ranking'?'ranks':'rules'));
   document.addEventListener('keydown',e=>{
     if(previewing||showcase||e.code!=='Space'||e.repeat||play.hidden||phone.inert||document.querySelector('dialog[open]')||e.target.closest('button,input,a,select,textarea'))return;
     e.preventDefault();actions.spin();
   });
   const last=phone.querySelector('.start-footer');
   const lib=document.createElement('button');lib.type='button';lib.className='text-button';lib.textContent='結末を読む';lib.onclick=()=>actions.library();
   last.append(lib);last.style.flexWrap='wrap';

   const show=last.querySelector('a');
   show.href='#effects';show.onclick=e=>{e.preventDefault();openShowcase();};
   if(menu){
     const back=document.createElement('a');back.href='#menu';back.textContent='作品を選ぶ';last.append(back);
   }
   const params=new URLSearchParams(location.search);
   const open=intent||params.get('showcase');
   queueMicrotask(()=>{
      if(['endings','reveal','drama'].includes(open))actions.library(params.get('ending'));
      else if(open==='review')actions.review();
      else if(open==='cv')actions.previewCV(params.get('ending'));
      else if(open==='effects'||open==='auto'||params.has('showcase'))openShowcase(open==='auto');
   });
 }
 function celebrate(t){
   fx.rain(t===6?RAINBOW:GOLDS,prefers?15:65);
   phone.classList.remove('celebrate');void phone.offsetWidth;phone.classList.add('celebrate');
 }
 // 2台で異なるカットインの順序と、最後のリールの減速を維持する。
 async function animate(s,r){
   const previousScore=score;
   spinning=true;vib.tap();$('spin').setAttribute('aria-busy','true');$('spin').disabled=true;rankButtons.forEach(b=>b.disabled=true);
   try{
     sound.lever();
     if(r.was&&!s.rush)await rush.end();
     const top=Math.max(...r.tiers),kind=top===6?'rainbow':'gold';
     lamps[s.step-1]=top;runs[s.step-1]=s.rush>0;
     const reels=[...$('reels').children];
     sound.spin();
     reels.forEach(row=>{
       if(!first){row.classList.remove('landed');row.dataset.tier='0';}
       row.classList.add('spinning');startWealthReel(row);
     });
     if(!first){
       $('story').textContent=r.freeze?'時が止まる。そして、運命が動き出す。':s.rush?'チャンス到来。いつもより大きく伸びる予感。':'6つのスロットが、未来をつくる。';
       rush.update(!!s.rush);
     }
     if(!r.was&&s.rush){vib.rush();await rush.play();}
     if(r.freeze){
       vib.freeze();if(!first)phone.classList.add('freeze');
       await cutin.play('freeze');phone.classList.remove('freeze');
     }else if(first&&top>=5)await cutin.play(kind);
     await wait(550);
     if(!first&&!r.freeze&&top>=5)await cutin.play(kind);
     for(const [i,row] of reels.entries()){
       const t=r.tiers[i];
       if(i===5&&t>=5&&!prefers){row.querySelector('.win').classList.add('slow','reach');await wait(420);}
       if(t>=5){
         if(!first)$('story').textContent=t===6?'虹のきらめき。運命の大チャンス！':'金のきらめき。特別な成長！';
         await wait(550);
       }
       row.classList.remove('spinning');
       if(!first){row.classList.add('landed');row.dataset.tier=t;}
       stopWealthReel(row,t,r.gains[i]);sound.land(i,t,r.gains[i],r.freeze);
       const value=row.querySelector('.value');value.textContent=s.values[i];
       if(!first){value.classList.remove('bump');void value.offsetWidth;value.classList.add('bump');}
       row.querySelector('.grade').textContent=grade(s.values[i]);
       row.querySelector('.gauge i').style.width=s.values[i]+'%';
       impact.land(row,t);vib.land(t);if(t>=5)celebrate(t);
       await wait(t>=5?420:140);
     }
     render(s);impact.score(score-previousScore);await wait(350);
     if(!s.pending&&!s.end)$('story').textContent=first?'次の時間へ、少しずつ。':'少し成長した。次の時間へ進もう。';
   }finally{
     sound.stopWheel();
     spinning=false;$('spin').disabled=false;$('spin').setAttribute('aria-busy','false');rankButtons.forEach(b=>b.disabled=false);
   }
 }
 function openShowcase(auto=false){
   if(showcase||spinning)return;
   const entry=()=>({player:$('name').value.trim(),partner:$('partner').value.trim(),gender:input('protagonist'),region:input('hometown')});
   const blank=()=>Story.create(game,entry(),0x122317);
   enter(blank());play.inert=true;
   showcase=mountShowcase(cutin,{rush});
   const {panel}=showcase;
   panel.querySelector('div small').textContent='回して体験するか、演出だけを再生できます。';
   sound.control(panel.firstElementChild);
   const quick=document.createElement('div');quick.className='demo-choose';
   quick.innerHTML='<b>リールで体験する</b><small>演出確認用の試し回しです。プレイ記録には残りません。</small><div class="demo-buttons"><button data-roll="gold">金</button><button data-roll="rainbow">虹</button><button data-roll="freeze">フリーズ</button><button data-roll="rush">モテ期</button></div>';
   const leave=document.createElement('button');leave.className='showcase-loop';leave.textContent='タイトルに戻る';leave.type='button';
   panel.insertBefore(quick,panel.children[1]);panel.append(leave);
   quick.querySelector('button').focus({preventScroll:true});
   let demoBar;
   function back(){
     if(spinning)return;
     rush.update(false);fx.clear();previewing=false;demoBar?.remove();play.classList.remove('trial-roll');panel.hidden=false;play.inert=true;
     panel.querySelector('[data-roll]')?.focus({preventScroll:true});
   }
   leave.onclick=()=>{
     if(spinning)return;
     showcase.stop();panel.remove();showcase=null;previewing=false;play.inert=false;screen('start');rush.update(false);fx.clear();$('start').scrollTop=0;
     if(new URLSearchParams(location.search).has('showcase')&&location.protocol!=='file:')history.replaceState(null,'',location.pathname);
   };
   async function demo(k){
     if(spinning||!showcase)return;
     showcase.stop();rush.update(false);previewing=true;panel.hidden=true;play.inert=false;
     const trial=blank();enter(trial);
     const r=Story.spin(trial,k==='freeze'?'freeze':k==='rush'?'rush':undefined);
     // プレビューにだけ出目を固定し、プレイ記録には含めない。
     r.was=0;r.freeze=k==='freeze';r.rush=trial.rush=k==='rush'?3:0;
     if(!r.freeze){
       const tiers=k==='rush'?[1,2,4,3,4,3]:[1,3,2,4,1,k==='gold'?5:6];
       r.tiers=tiers;r.gains=tiers.map(t=>[0,2,4,5,8,12,18][t]);
       trial.values=blank().values.map((v,i)=>v+r.gains[i]);
     }
     play.classList.add('trial-roll');
     if(!demoBar){
       demoBar=document.createElement('div');demoBar.className='slot-tools demo-return';
       demoBar.innerHTML='<button type="button">演出一覧へ</button><button type="button">もう一度</button>';
       demoBar.firstElementChild.onclick=back;
     }
     demoBar.lastElementChild.onclick=()=>demo(k);
     demoBar.hidden=true;play.querySelector('.slot-console').append(demoBar);$('spin').onclick=()=>{};
     await animate(trial,r);
     $('spin').onclick=()=>demo(k);demoBar.hidden=false;demoBar.firstElementChild.focus({preventScroll:true});
   }
   quick.onclick=e=>{const k=e.target.dataset.roll;if(k)demo(k);};
   const reset=()=>{$('spin').onclick=actionsRef.spin;};
   leave.addEventListener('click',reset);
   if(auto)setTimeout(()=>{if(showcase&&!previewing&&panel.isConnected)showcase.cycle();},1000);
 }

 // 決めた関係は変えず、今回の最高の出目をカードの光り方に反映する。
 for(const panel of [$('eventDialog'),$('ladderPanel')]){
   // closedby 非対応のブラウザでも、回答や結末を閉じて進行不能にしない。
   panel.addEventListener('cancel',e=>e.preventDefault());
   panel.addEventListener('keydown',e=>{if(e.key==='Escape')e.preventDefault();});
 }
 async function finale(s){
   $('spin').disabled=true;rankButtons.forEach(b=>b.disabled=true);
   if(rush.active)await rush.end();
   screen('play');$('spin').hidden=true;
   const panel=$('ladderPanel'),ladder=$('ladder');
   panel.hidden=false;panel.dataset.phase='waiting';panel.dataset.tier=s.bestTier;
   ladder.innerHTML=first
    ?'<p class="fate-question">小学校の出会いから、74年。</p><div class="fate-seal" aria-hidden="true">絆</div><p class="fate-suspense">ふたりが歩んだ、その先は…</p>'
    :'<div class="fate-doors" aria-hidden="true"></div><div class="fate-waiting"><span>あなたが磨いてきた、その先に。</span><p role="status">最後のご縁が<br>いま、明らかに。</p><i aria-hidden="true"></i></div>';
   panel.showModal();panel.scrollTop=0;
   await wait(1400);
   panel.close();panel.hidden=true;
 }
 function card(s,host,n,image,prelude){
   fx.clear();phone.classList.remove('celebrate','freeze');
   const scroll=$('result').querySelector('.res-scroll');
   $('endingImage').src=image;$('endingImage').alt=s.end.title;
   $('resultKicker').textContent=cfg.title;
   $('resultCount').textContent=n===null?'結末の見本':n+'回目の人生';
   $('resultAge').textContent=s.age+'歳の結末';
   $('resultName').textContent=first?s.player+' ＆ '+s.partner:s.player;
   $('resultTitle').textContent=s.end.title;
   $('resultPrelude').textContent=prelude;
   $('resultScene').textContent=s.end.body;
   $('resultClosing').textContent=s.end.closing;
   $('resultMetricLabel').textContent=first?'絆偏差値':'婚活偏差値';
   $('resultMetric').textContent=Story.score(s);
   $('resultCard').dataset.tier=s.bestTier;
   paintSlotCard(s,cfg,{descriptor:{name:s.end.title,femaleName:s.end.title,tier:s.bestTier,share:s.hitSpins}});
   $('resultRarity').textContent=s.end.rel;
   scroll.querySelector('details').open=false;
   scroll.append(host);host.hidden=false;phone.inert=false;screen('result');scroll.scrollTop=0;
   $('resultTitle').focus({preventScroll:true});
   if(n!==null && s.bestTier>=5 && !prefers)celebrate(s.bestTier>=6?6:5);
 }
 return {game,bind,home,enter,render,animate,dialog,finale,card,cover:value=>{phone.inert=value;},focus:()=>{if(!spinning)$('spin').focus({preventScroll:true});},tap:()=>vib.choice()};
}


const STYLE='/css/story.css?v=line-green-1';
// 物語の表示と操作。外部へ移るのは本人が最後のリンクを押した時だけ。
// QRコードとアプリ起動をLINE公式のプロフィールURLに任せ、LIFFへの再転送を避ける。
const LINE_ID='@931ifrgg';
const LINE_URL='https://line.me/R/ti/p/'+encodeURIComponent(LINE_ID);
function runSite(adapter){
 const host=document.createElement('div');host.id='story-edition';document.body.append(host);
 const root=host.attachShadow({mode:'open'}),el=document.createElement('main'),css=document.createElement('style');
 // ホストを結果欄に移すたびに外部CSSを再取得すると、読込中にロゴが原寸で表示される。
 css.textContent=':host{visibility:hidden}';
 root.append(css,el);
 const stylesReady=fetch(STYLE).then(response=>{
   if(!response.ok)throw Error('story.css');
   return response.text();
 }).then(text=>{css.textContent=text;}).catch(()=>{
   css.textContent='@import url("'+STYLE+'");';
 });
 const q=s=>root.querySelector(s);
 const safe=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const sub=v=>String(v).replaceAll('あの子',()=>state?.partner||'あの子');
 const txt=v=>safe(sub(v));
 const store=new Map();
 const load=(key,fallback)=>{const k='life-slot-edition-2:'+key;try{return store.get(k)??JSON.parse(localStorage.getItem(k))??fallback;}catch{return store.get(k)??fallback;}};
 const save=(key,v)=>{const k='life-slot-edition-2:'+key;store.set(k,v);try{localStorage.setItem(k,JSON.stringify(v));}catch{}};
 const btn=(doit,text,cl='btn go')=>`<button type="button" class="${cl}" data-do="${doit}">${text}</button>`;
 const link=(doit,text)=>btn(doit,text,'link');
 const outline=(doit,text)=>btn(doit,text,'outline');
 const top=(name,go='home',label='作品を選ぶ')=>`<div class="top">${link(go,'‹　'+label)}<strong>${name}</strong></div>`;
 const card=(v,cl='')=>`<article class="card ${cl}"><div class="pad">${v}</div></article>`;
 const title=g=>Story.games[g].title;
 const count=g=>Story.catalogue(g).length;
 const game=adapter.game;
 let state=null,locked=false,reading=false,view='',bookPos=0;
 const plays=()=>Number(load(game+':count',0))||0;
 function show(key,html,wrap='',theme=game,reset=true){
   if(host.parentNode!==document.body){document.body.append(host);host.removeAttribute('data-inline');}
   view=key;host.hidden=false;el.dataset.screen=key;el.className=theme;
   adapter.cover(true);
   el.innerHTML=`<div tabindex="-1" class="wrap ${wrap}">${html}</div>`;
   if(reset){host.scrollTop=0;q('.wrap').focus({preventScroll:true});}
 }
 function uncover(){host.hidden=true;if(host.parentNode!==document.body){document.body.append(host);host.removeAttribute('data-inline');}adapter.cover(false);}

 function home(){
   reading=false;state=null;uncover();el.replaceChildren();adapter.home(plays(),view===''?load(game+':entry',{}):null);view='setup';
 }
 function start(p){
   reading=false;locked=false;
   const prefs={...p,player:String(p.player||'').trim().slice(0,12),partner:String(p.partner||'').trim().slice(0,12)};
   save(game+':entry',prefs);
   state=Story.create(game,prefs);

   adapter.enter(state);uncover();view='play';
 }
 function play(){
   view='play';adapter.render(state);uncover();adapter.focus();
 }
 async function spin(){
   if(locked||!state||view!=='play'||state.pending||state.end)return;
   locked=true;
   try{
     const r=Story.spin(state);
     await adapter.animate(state,r);
     if(state.pending){
       view='choice';
       adapter.dialog.open(state,sub(state.pending.text),Story.periods[game].length);
     }else if(state.end)await finish();else play();
   }finally{locked=false;}
 }
 function pick(i){
   if(view!=='choice'||locked||!state.pending)return;
   const row=Story.choose(state,i);
   adapter.tap();
   view='answer';
   const label=state.config.ages[state.step]+'歳へ進む';
   adapter.dialog.answer(i,sub(row.after),label);
 }
 function next(){
   if(view!=='answer')return;
   play();
 }
 async function finish(){
   if(state.saved)return;
   state.saved=true;view='ending';uncover();
   save(game+':count',plays()+1);
   const rows=load(game+':scores',[]);
   save(game+':scores',[{name:state.player,end:state.end.title,score:Story.score(state)},...(Array.isArray(rows)?rows:[])].slice(0,100));
   await adapter.finale(state);
   await cv();
 }
 function history(){
   return `<ol class="timeline">${state.history.map(r=>`<li><b>${r.age}歳　${r.title}</b><p>${txt(r.text)}</p><strong>✓　${safe(r.choice)}</strong><span class="note">もう一方　${safe(r.options.find(t=>t!==r.choice))}</span><p>${txt(r.after)}</p></li>`).join('')}</ol>`;
 }
 // 見本も実際のプレイも、結末から相談案内までを同じページに続ける。
 async function cv(){
   const s=state,e=s.end;
   const [image]=await Promise.all([finalArt(s),stylesReady]);
   if(state!==s)return;
   const bridge={
     table:['誰と、どんな食卓を囲みたい？','一緒に料理をする日も、買ってきたお惣菜で済ませる日も。心地よいと思える暮らしを、少し話してみませんか。'],
     travel:['次の休日、誰とどこへ行く？','遠くまで出かけたい日も、家でゆっくりしたい日も。どんな相手となら自然体でいられるか、仲人と一緒に考えませんか。'],
     garden:['ふたりで、何を育てたい？','ベランダの小さな鉢植えから、何十年後の夢まで。あなたが大事にしたい暮らしを聞かせてください。'],
     show:['隣で、どんな人と笑いたい？','同じものに笑ったり、知らない世界を教え合ったり。ふたりで楽しみたいことから、お相手の希望を話してみませんか。'],
     gift:['大切な人と、どう過ごしたい？','もし一時間だけ自由な時間が増えたら。そんな小さな願いから、理想の結婚生活を考えてみませんか。'],
     plane:['これから、誰と歩きたい？','ふたりで行きたい場所や、いつか始めたいこと。これからの出会いについて、仲人に話してみませんか。'],
     marble:['どんな景色を一緒に見たい？','旅先の海も、近所の夕焼けも。どんな人が隣にいたらうれしいか、あなたの言葉で聞かせてください。'],
     bell:['どんな言葉を交わしたい？','「おかえり」や「一緒に帰ろう」。毎日聞きたいひと言から、あなたに合う関係を考えてみませんか。'],
     leaf:['どんな幸せを分け合いたい？','一緒に帰る、休日に散歩する。ささやかでも大切にしたいことを、仲人に話してみませんか。']
   }[e.group];
   const ico='<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M21.5 11c0 5-4.4 8.7-9.5 8.7-1.3 0-2.6-.2-3.8-.7L3 21l1.4-4.9A8.2 8.2 0 0 1 2.5 11C2.5 6 6.9 2.5 12 2.5S21.5 6 21.5 11Z"/><path d="M7 11h2m2 0h2m2 0h2"/></svg>';
   show('cv',card(`<div class="report-tools">
     <details><summary>3つの選択を振り返る</summary>${history()}</details>
     <div class="row">${outline('copy','結果をコピー')}${outline('png','画像を保存')}</div>
     <div class="note" role="status" id="report"></div>
   </div>
   <section class="consult" aria-labelledby="consultTitle">
     <header class="consult-hero">
       <img src="/assets/love/honkikon/logo.webp" width="420" height="150" style="max-width:min(100%,150px);height:auto" alt="ホンキ婚">
       <p class="k orn">結婚相談所 ホンキ婚</p>
     </header>
     <div class="consult-body">
       <h2 id="consultTitle">${bridge[0]}</h2><p class="copy">${bridge[1]}</p>
       <a class="btn line" href="${LINE_URL}" rel="noopener noreferrer" referrerpolicy="no-referrer" target="_blank" data-cv="official-line">${ico}ホンキ婚の公式LINEで相談する</a>
       <p class="note">友だち追加後、トークで「質問」と送ってください。<br>ゲームの名前や結果は送信されません。</p>
       <details class="line-help"><summary>LINEが開かないときは</summary>
         <p>LINEの「友だち追加」から「検索」を選び、次のIDを入力してください。</p>
         <div class="line-id"><strong>${LINE_ID}</strong>${outline('copyLine','IDをコピー')}</div>
         <p class="note" id="lineStatus" role="status"></p>
       </details>
     </div>
   </section>
   <nav class="row report-nav" aria-label="ゲームに戻る">${reading?outline('listBack','結末一覧へ'):''}${outline('home',reading?'タイトルへ':'もう一度遊ぶ')}</nav>`,'cv center'));
   host.setAttribute('data-inline','');
   adapter.card(s,host,reading?null:plays(),image,sub(e.pre));
 }
 function catalogue(g,restore=false){
   reading=true;state=null;
   if(!restore)bookPos=0;
   const list=Story.catalogue(g),groups=[...new Set(list.map(x=>x.setup))];
   show('library',top(title(g),'home','タイトルへ')+card(`<div class="k">STORY COLLECTION</div><h2>${list.length}通りの結末</h2>
     <p class="copy">3回の最重要選択と、リールで育てた力で結末が変わります。各話で選択例も読めます。</p>
     ${groups.map((name,i)=>`<div class="shelf"><h3>0${i+1}　${name}</h3>${list.filter(t=>t.setup===name).map(t=>btn('sample-'+t.id,`<small>${t.action}</small><b>${t.title}</b>`,'')).join('')}</div>`).join('')}
     ${btn('home','タイトルへ')}`),'book');
   if(restore)host.scrollTop=bookPos;
 }
 function sample(id){
   reading=true;state=Story.example(game,id);
 }
 function info(kind){
   const playing=view==='play';
   const c=Story.games[game],back=playing?'continue':'homeSetup';
   const scores=load(game+':scores',[]);
   const rows=Array.isArray(scores)?scores.filter(r=>Number.isFinite(r?.score)).sort((a,b)=>b.score-a.score):[];
   const rules=`<h3>遊び方</h3><p>${c.ages[0]}歳から${c.ages.at(-1)}歳まで、全${c.ages.length}回転。「回す」で6つの力が伸び、${Story.periods[game].join('・')}歳に最重要選択が登場します。毎回同じ順番で6回、二択が現れます。</p>
   <h3>結末が決まるとき</h3><p>${game==='wealth'?'18歳で進路、26歳で今の恋を続けるかを選び、30歳でライバルが登場。身を引いた先には、新しい出会いや独立も。最も高い魅力と選択、運で未来が変わります。':'再会、告白、将来の約束。3回の選択と、育てた力、運で、夫婦・恋人・親友・初恋の思い出に分かれます。'}全${count(game)}編。</p>
   <h3>スロットとスコア</h3><p>通常の各枠は灰9%、白40%、青28%、緑14%、赤6%、金2.5%、虹0.5%。モテ期は通常時5.5%で始まり、3回転は高い色ほど重みが増します。フリーズは${game==='wealth'?'1プレイ':'1回転'}につき0.1%で全枠が虹、各＋15。各能力は最大100。6つの力の平均×0.65に35を加えて四捨五入した値がスコアです。上限は99です。</p><h3>記録について</h3><p>ゲーム内の架空の数値です。名前と記録はこのブラウザにのみ保存します。途中の人生は保存しません。</p>`;
   show('info',top(title(game),back,'戻る')+card((kind==='stop'?' <h2>タイトルに戻りますか？</h2><p class="copy">今回の途中経過は保存されません。</p>'+btn('home','中断して戻る'):kind==='rules'?rules:`<h2>スコアランキング</h2><p class="copy">このブラウザで最後まで遊んだ最新100回の記録です。</p><ol class="timeline">${rows.length?rows.map((r,i)=>`<li><b>${1+rows.findIndex(t=>t.score===r.score)}位　${safe(r.name)}　·　${r.score}</b><p>${safe(r.end)}</p></li>`).join(''):'<li>まだ記録がありません。</li>'}</ol>`)+btn(back,'戻る'),'review'),'book');
 }
 function review(){
   show('review',top('ストーリーの見直し','home','タイトルへ')+card(`<h3>玉の輿スロット</h3>

<p>18・26・30歳に最重要選択。32歳で結婚や独立など25通りの未来へ。</p>
   ${btn('read-wealth','玉の輿の結末を読む')}
   <div class="divider"></div><h3>初恋スロット</h3>

<p>15・22・28歳に最重要選択。幼馴染との出会いから74年後、16通りの結末へ。</p>
   ${btn('read-first','初恋の結末を読む')}
<h3>もう一度遊ぶとき</h3><p>同じ年齢には毎回同じ二択が並びます。リールの結果によって同じ選択から違う未来に進むこともあります。</p>
   <h3>最後の画面</h3><p>結果画面の下に、結婚相談所ホンキ婚の案内が続きます。どの結末にもホンキ婚公式LINEのボタンがあり、プレイヤーが押したときだけLINEの友だち追加画面を開きます。</p>
   ${btn('demoCV','結果と相談案内を見る')}<div class="foot">${link('home','タイトルへ')}</div>`,'review'),'book','');
 }

 function asText(s){
   return ['【'+s.config.title+'】'+s.player,s.age+'歳　'+s.end.title+'（'+s.end.rel+'）',sub(s.end.pre),s.end.body,s.end.closing,'スコア '+Story.score(s)].join('\n');
 }
 async function copy(line=false){
   const str=line?LINE_ID:asText(state),r=q(line?'#lineStatus':'#report');
   const done=line?'LINE IDをコピーしました。':'結果をコピーしました。';
   try{await navigator.clipboard.writeText(str);r.textContent=done;}
   catch{
     const area=document.createElement('textarea');area.value=str;area.style.width='100%';area.rows=6;r.replaceChildren(area);area.select();
     if(document.execCommand('copy'))r.textContent=done;
     else area.setAttribute('aria-label',line?'LINE IDを選択してコピー':'結果を選択してコピー');
   }
 }
 async function png(){
   const s=state,cv=document.createElement('canvas'),im=new Image(),report=q('#report'),button=q('[data-do=png]');
   const pre=sub(s.end.pre);
   button.disabled=true;
   try{
     im.src=await finalArt(s);
     await im.decode();
     paintPostcard(cv,im,s,Story.score(s),pre);
     const blob=await new Promise(resolve=>cv.toBlob(resolve,'image/png'));if(!blob)throw Error();
     const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=s.game+'-'+s.end.id+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);report.textContent='結果画像を作成しました。';
   }catch{report.textContent='画像を作れませんでした。結果のコピーをご利用ください。';}
   finally{button.disabled=false;}
 }
 root.addEventListener('click',e=>{
   const action=e.target.closest('button')?.dataset.do;if(!action||locked)return;

   if(action.startsWith('read-')){const g=action.slice(5);if(g===adapter.game)return catalogue(g);location.href=(g==='first'?'/first-love/':'/tamanokoshi/')+'?showcase=endings';return;}
   if(action.startsWith('sample-')){bookPos=host.scrollTop;sample(action.slice(7));return cv();}
   switch(action){
    case 'home':home();break;
    case 'rules':case 'ranks':case 'stop':info(action);break;
    case 'homeSetup':home();break;
    case 'continue':play();break;
    case 'copyLine':copy(true);break;
    case 'copy':copy();break;
    case 'png':png();break;
    case 'review':review();break;
    case 'demoCV':previewCV();break;
    case 'listBack':catalogue(game,true);break;
   }
 });
 function previewCV(id){
   bookPos=0;
   sample(Story.catalogue(game).some(e=>e.id===id)?id:game+'-0');
   cv();
 }
 adapter.bind({start,spin,pick,next,info,library:id=>{
   if(id&&Story.catalogue(game).some(e=>e.id===id)){sample(id);cv();}
   else catalogue(game);
 },review,previewCV});
 home();
}

runSite(createAdapter());
