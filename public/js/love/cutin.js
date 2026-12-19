import {surroundMarkup} from './surround.js?v=20261206-5';
// 2作品の本編・試し回しで共通のアニメ演出を使用。
export function createCutIn({reduced=false,onPlay=()=>{},scenes:customScenes=null}={}) {
  const scenes=customScenes||{
    gold:{text:'恋の予感！',asset:'anime-cutin-gold'},
    rainbow:{text:'ご縁到来！',asset:'anime-cutin-rainbow'},
    freeze:{text:'運命開花！',asset:'anime-cutin-freeze'}
  };
  const source=scene=>scene.src||'/assets/love/'+scene.asset+'.png';
  const dialog=document.createElement('dialog');
  dialog.id='cutinDialog';dialog.className='cutin-dialog anime-cutin';
  dialog.setAttribute('aria-labelledby','cutinWord');
  dialog.innerHTML=`<div class="cutin-surround">${surroundMarkup()}</div><div class="cutin-scene"><img class="anime-cutin-art" src="${source(scenes.gold)}" alt=""><h2 id="cutinWord">${scenes.gold.text}</h2></div>`;
  document.getElementById('phone').appendChild(dialog);
  const image=dialog.querySelector('.anime-cutin-art');
  let finish=null,timer=null,playback=0;
  const close=()=>{playback++;if(!finish)return;clearTimeout(timer);dialog.close();delete document.body.dataset.effect;const resolve=finish;finish=null;resolve();};
  dialog.addEventListener('cancel',e=>e.preventDefault());
  const readiness=Object.fromEntries(Object.entries(scenes).map(([kind,scene])=>{
    const img=new Image();img.src=source(scene);
    return [kind,typeof img.decode==='function'?img.decode().catch(()=>{}):Promise.resolve()];
  }));
  return {
    close,
    async play(kind='gold',{preview=false}={}) {
      close();const token=playback,scene=scenes[kind];
      image.src=source(scene);
      dialog.querySelector('#cutinWord').textContent=scene.text;
      await readiness[kind];
      if(token!==playback)return;
      dialog.dataset.kind=kind;dialog.dataset.preview=String(preview);document.body.dataset.effect=kind;
      dialog.classList.toggle('is-reduced',reduced);
      dialog.classList.remove('is-playing');dialog.showModal();onPlay(kind);void dialog.offsetWidth;dialog.classList.add('is-playing');
      return new Promise(resolve=>{finish=resolve;timer=setTimeout(close,reduced?900:kind==='freeze'?1800:kind==='rainbow'?1600:1400);});
    }
  };
}

export function mountShowcase(cutin,{rush=null}={}) {
  const panel=document.createElement('aside');panel.className='showcase-panel';
  panel.setAttribute('aria-label','演出プレビュー');
  panel.innerHTML='<div><span>LIVE PREVIEW</span><b>金・虹・覚醒・モテ期到来</b><small>演出だけを再生します。</small></div><div class="showcase-buttons"><button data-show="gold">金演出を再生</button><button data-show="rainbow">虹演出を再生</button><button data-show="freeze">覚醒演出を再生</button>'+(rush?'<button data-show="rush">モテ期到来を再生</button>':'')+'</div><button class="showcase-loop" aria-pressed="false">'+(rush?'金 → 虹 → 覚醒 → モテ期を連続再生':'金 → 虹を連続再生')+'</button><p class="showcase-status" role="status">見たい演出を選んでください。</p>';
  document.getElementById('phone').prepend(panel);
  if(rush){const endButton=document.createElement('button');endButton.dataset.show='end';endButton.textContent='モテ期終了を確認';panel.querySelector('.showcase-buttons').appendChild(endButton);}
  let sequence=0;
  const status=panel.querySelector('.showcase-status'),loop=panel.querySelector('.showcase-loop');
  const label=rush?'金 → 虹 → 覚醒 → モテ期を連続再生':'金 → 虹を連続再生';
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const closeAll=()=>{cutin.close();if(rush)rush.close();};
  function stop(){sequence++;closeAll();loop.setAttribute('aria-pressed','false');loop.textContent=label;status.textContent='停止しました。各演出は何度でも再生できます。';}
  function playScene(kind){return kind==='end'&&rush?rush.end():kind==='rush'&&rush?rush.play({preview:true}):cutin.play(kind,{preview:true});}
  async function play(kind){const token=++sequence;closeAll();loop.setAttribute('aria-pressed','false');loop.textContent=label;status.textContent=(kind==='end'?'モテ期終了':kind==='rush'?'モテ期到来':kind==='gold'?'金演出':kind==='freeze'?'覚醒演出':'虹演出')+'を再生中…';await playScene(kind);if(token===sequence)status.textContent='もう一度再生するか、別の演出を選べます。';}
  async function cycle(){const token=++sequence;closeAll();loop.setAttribute('aria-pressed','true');loop.textContent='連続再生を止める';const scenes=rush?['gold','rainbow','freeze','rush']:['gold','rainbow'];while(token===sequence){for(const kind of scenes){if(token!==sequence)break;status.textContent=(kind==='rush'?'④ モテ期到来':kind==='gold'?'① 金演出':kind==='freeze'?'③ 覚醒演出':'② 虹演出')+'を再生中';await playScene(kind);if(kind==='rush'&&rush)await rush.end();if(token!==sequence)break;await wait(1000);}}}
  panel.addEventListener('click',e=>{const kind=e.target.dataset.show;if(kind)play(kind);else if(e.target===loop){if(loop.getAttribute('aria-pressed')==='true')stop();else cycle();}});
  return {cycle,stop,panel};
}
