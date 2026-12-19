// Display-only reel sequence ported from the captured baseball front end.
// It never reads or changes the life simulation's seeded RNG.
const LO=[0,1,3,5,7,10,15],HI=[0,2,4,6,9,13,20],WEIGHTS=[6,30,24,14,7,3,1];
const cellHTML=(tier,gain,mid=false)=>`<div class="cell t${tier}${mid?' mid':''}"><b${mid?' class="gain"':''}>+${gain}</b></div>`;
function randCell(){let u=Math.random()*WEIGHTS.reduce((a,b)=>a+b,0),tier=6;for(let i=0;i<WEIGHTS.length;i++){u-=WEIGHTS[i];if(u<0){tier=i;break;}}return cellHTML(tier,LO[tier]+Math.floor(Math.random()*(HI[tier]-LO[tier]+1)));}
export function buildWealthReel(label,value){
  return `<div class="reel reference-reel" data-tier="0"><header class="rhead"><span class="rname">${label}</span><span class="pl-main"><small class="grade">F</small><strong class="value val">${value}</strong></span></header><div class="window win" data-t="0"><div class="strip">${randCell()}<div class="cell t0 mid"><b class="gain">?</b></div>${randCell()}</div><i class="win-ring"></i></div><div class="gauge"><i></i></div></div>`;
}
export function startWealthReel(el){const win=el.querySelector('.win'),six=Array.from({length:6},randCell).join('');win.classList.remove('land','slow','reach');delete win.dataset.t;win.querySelector('.strip').innerHTML=six+six;win.classList.add('spinning');}
export function stopWealthReel(el,tier,gain){const win=el.querySelector('.win');win.classList.remove('spinning','slow','reach');win.querySelector('.strip').innerHTML=randCell()+cellHTML(tier,gain,true)+randCell();win.dataset.t=String(tier);void win.offsetWidth;win.classList.add('land');}
