import {surroundMarkup} from './surround.js?v=20261206-5';
export function createRush({reduced=false,onPlay=()=>{},logo='/assets/love/japan-moteki-logo.png'}={}){
  const phone=document.getElementById('phone'),badge=document.getElementById('rush');
  badge.setAttribute('aria-label','モテ期到来！');
  badge.innerHTML=`<img class="rush-badge-logo" src="${logo}" alt="モテ期到来">`;
  const dialog=document.createElement('dialog');dialog.className='rush-arrival';dialog.id='rushArrival';
  dialog.setAttribute('aria-label','モテ期到来！');
  dialog.innerHTML=`<div class="rush-arrival-stage"><div class="rush-energy" aria-hidden="true"></div>${surroundMarkup()}<div class="rush-spectrum" aria-hidden="true"></div><div class="rush-burst" aria-hidden="true"></div><div class="rush-orbit orbit-one" aria-hidden="true"></div><div class="rush-orbit orbit-two" aria-hidden="true"></div><div class="rush-arrival-copy"><img class="rush-arrival-logo" src="${logo}" alt="モテ期到来"></div><div class="rush-hearts" aria-hidden="true"><i style="--n:0;--x:0%;--size:18px">♥</i><i style="--n:1;--x:29%;--size:30px">♥</i><i style="--n:2;--x:58%;--size:42px">♥</i><i style="--n:3;--x:87%;--size:54px">♥</i><i style="--n:4;--x:16%;--size:18px">♥</i><i style="--n:5;--x:45%;--size:30px">♥</i><i style="--n:6;--x:74%;--size:42px">♥</i><i style="--n:7;--x:3%;--size:54px">♥</i><i style="--n:8;--x:32%;--size:18px">♥</i><i style="--n:9;--x:61%;--size:30px">♥</i><i style="--n:10;--x:90%;--size:42px">♥</i><i style="--n:11;--x:19%;--size:54px">♥</i><i style="--n:12;--x:48%;--size:18px">♥</i><i style="--n:13;--x:77%;--size:30px">♥</i><i style="--n:14;--x:6%;--size:42px">♥</i><i style="--n:15;--x:35%;--size:54px">♥</i><i style="--n:16;--x:64%;--size:18px">♥</i><i style="--n:17;--x:93%;--size:30px">♥</i></div><div class="rush-confetti" aria-hidden="true">${Array.from({length:40},(_,i)=>`<i style="--n:${i};--x:${(i*37)%100}%;--h:${i*47%360}deg;--drift:${i%2?1:-1}"></i>`).join('')}</div><div class="rush-stars" aria-hidden="true">${Array.from({length:28},(_,i)=>`<i style="--n:${i};--x:${(i*31)%100}%;--y:${(i*43)%100}%">✦</i>`).join('')}</div><div class="rush-flash" aria-hidden="true"></div></div>`;
  phone.appendChild(dialog);
  const reset=document.createElement('div');reset.className='rush-reset';reset.setAttribute('aria-hidden','true');phone.appendChild(reset);
  const marquee=phone.querySelector('.marquee span'),normalMarquee=marquee?.textContent;
  let active=false,exitEpoch=0;
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,reduced?Math.min(ms,100):ms));
  function setActive(value){active=value;badge.hidden=!value;phone.classList.toggle('rush-active',value);if(marquee)marquee.textContent=value?'モテ期 · 特別なご縁が続く':normalMarquee;}
  const readiness=Promise.all([logo,document.body.classList.contains('childhood')?'/assets/love/first-journey/romance-burst.jpg':'/assets/love/pachi-rainbow-burst.png'].map(src=>{const img=new Image();img.src=src;return typeof img.decode==='function'?img.decode().catch(()=>{}):Promise.resolve();}));
  let finish=null,timer=null,playback=0;
  function close(){playback++;if(!finish)return;clearTimeout(timer);dialog.close();delete document.body.dataset.effect;const done=finish;finish=null;done();}
  dialog.addEventListener('cancel',e=>e.preventDefault());
  return {
    close,
    get active(){return active;},
    update(value){exitEpoch++;phone.classList.remove('rush-ending');setActive(value);},
    async end(){if(!active)return;onPlay('end');const epoch=++exitEpoch;phone.classList.add('rush-ending');await wait(180);if(epoch!==exitEpoch)return;setActive(false);await wait(320);if(epoch===exitEpoch)phone.classList.remove('rush-ending');},
    async play({preview=false}={}){
      close();const token=playback;
      await readiness;
      if(token!==playback)return;
      document.body.dataset.effect='rush';
      if(preview){exitEpoch++;setActive(true);}
      dialog.classList.toggle('is-reduced',reduced);
      dialog.classList.remove('is-playing');dialog.showModal();onPlay('rush');void dialog.offsetWidth;dialog.classList.add('is-playing');
      return new Promise(resolve=>{finish=resolve;timer=setTimeout(close,reduced?1200:2600);});
    }
  };
}
