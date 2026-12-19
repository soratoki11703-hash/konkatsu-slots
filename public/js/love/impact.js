import {GOLDS,RAINBOW} from '../fx.js';
export function createImpact(phone,fx,{reduced=false}={}){
  const overlay=document.createElement('div');overlay.className='hit-flare';overlay.setAttribute('aria-hidden','true');overlay.innerHTML='<i class="hit-wave"></i><i class="hit-halo"></i>';phone.appendChild(overlay);
  const delta=document.createElement('span');delta.className='score-delta';delta.setAttribute('aria-hidden','true');document.getElementById('metric').parentElement.appendChild(delta);
  let timer=null,deltaTimer=null;
  return {
    land(el,tier){
      if(tier<3)return;
      const box=el.querySelector('.win').getBoundingClientRect(),frame=phone.getBoundingClientRect(),x=box.x-frame.x+box.width/2,y=box.y-frame.y+box.height/2;
      const colors=tier===6?RAINBOW:tier===5?GOLDS:tier===4?['#ff3b52','#ffbac8','#fff']:['#2fdc80','#b9ffd9'];
      fx.burst(x,y,{n:reduced?5:tier>=5?55:tier===4?28:12,colors,speed:tier>=5?570:320,life:.9,size:3.2,gravity:420});
      if(tier>=4)fx.ring(x,y,colors[0],tier>=5?210:120,7);
      if(tier<4)return;
      phone.dataset.impact=tier===6?'rainbow':tier===5?'gold':'red';
      phone.classList.remove('impact-on');void phone.offsetWidth;phone.classList.add('impact-on');
      clearTimeout(timer);timer=setTimeout(()=>{phone.classList.remove('impact-on');delete phone.dataset.impact;},900);
    },
    score(change){if(change<=0)return;delta.textContent='+'+change;delta.classList.remove('show');void delta.offsetWidth;delta.classList.add('show');clearTimeout(deltaTimer);deltaTimer=setTimeout(()=>delta.classList.remove('show'),1500);}
  };
}
