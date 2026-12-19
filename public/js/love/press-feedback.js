// Keep a fast tap visible without delaying clicks or game actions.
const held=new Map();
const control=target=>target?.closest?.('button,.gender-picker label,.region-picker label');
function release(el,immediate=false){const press=held.get(el);if(!press)return;clearTimeout(press.timer);const finish=()=>{el.classList.remove('is-pressed');held.delete(el);};if(immediate)finish();else press.timer=setTimeout(finish,Math.max(0,130-(performance.now()-press.at)));}
function down(el){if(!el||el.disabled||!el.closest('.phone'))return;const prior=held.get(el);if(prior)clearTimeout(prior.timer);held.set(el,{at:performance.now(),timer:null});el.classList.add('is-pressed');}
document.addEventListener('pointerdown',e=>{if(e.button===0)down(control(e.target));},{capture:true,passive:true});
document.addEventListener('pointerup',()=>{for(const el of held.keys())release(el);},{capture:true,passive:true});
document.addEventListener('pointercancel',()=>{for(const el of held.keys())release(el,true);},{capture:true,passive:true});
document.addEventListener('keydown',e=>{if(!e.repeat&&(e.key===' '||e.key==='Enter'))down(control(e.target));},true);
document.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')for(const el of held.keys())release(el);},true);
window.addEventListener('blur',()=>{for(const el of held.keys())release(el,true);});
document.addEventListener('visibilitychange',()=>{if(document.hidden)for(const el of held.keys())release(el,true);});
