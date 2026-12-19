import {score} from './engine.js?v=20261206-35';
import {outcomeById,outcomeName,outcomeImage} from './wealth-endings.js?v=20261206-35';
const $=id=>document.getElementById(id);
const point=(i,r)=>{const a=-Math.PI/2+i*Math.PI/3;return [100+Math.cos(a)*r,100+Math.sin(a)*r];};
const polygon=r=>Array.from({length:6},(_,i)=>point(i,r).map(x=>x.toFixed(1)).join(',')).join(' ');
const rarity=e=>e.tier===7?'ur':e.tier===6?'ssr':e.tier>=5?'sr':e.group==='wife'?'r':'n';
const grade=n=>n>=90?'S':n>=74?'A':n>=55?'B':n>=40?'C':n>=25?'D':n>=15?'E':'F';
const color=n=>n>=90?'#ff6ec7':n>=74?'#e393ff':n>=55?'#ff746f':n>=40?'#ffb65b':n>=25?'#f0d563':'#72bfff';
export function paintResultCard(s,config,{nextLife,descriptor=null}){
 const e=descriptor||outcomeById(s.endingId),r=rarity(e),card=$('resultCard');card.dataset.rarity=r;
 $('resultTitle').style.fontSize=`min(8cqw,${(60/Math.max(4,outcomeName(e,s.gender).length)).toFixed(2)}cqw)`;
 $('resultShare').textContent=String(e.share);
 $('resultRadar').innerHTML=[92,69,46,23].map(r=>`<polygon class="web" points="${polygon(r)}"/>`).join('')+Array.from({length:6},(_,i)=>{const [x,y]=point(i,92);return `<line class="spoke" x1="100" y1="100" x2="${x}" y2="${y}"/>`;}).join('')+`<polygon class="shape" points="${s.values.map((v,i)=>point(i,10+82*Math.min(1,v/100)).map(x=>x.toFixed(1)).join(',')).join(' ')}"/>`;
 $('resultRadar').setAttribute('aria-label',config.stats.map((name,i)=>name+' '+s.values[i]).join('、'));
 $('resultStats').innerHTML=config.stats.map((name,i)=>`<div><span>${name}</span><b style="color:${color(s.values[i])}">${grade(s.values[i])}</b><i>${s.values[i]}</i></div>`).join('');
 const milestones=$('resultMilestones');
 if(milestones){
   milestones.replaceChildren();
   for(const h of s.history.filter(h=>h.choice).slice(-3)){
     const li=document.createElement('li'),age=document.createElement('em'),choice=document.createElement('span');
     age.textContent=h.age+'歳';choice.textContent=h.choice;li.append(age,choice);milestones.append(li);
   }
 }
 const best=s.values.indexOf(Math.max(...s.values));$('resultBest').textContent=config.stats[best];$('resultBestValue').textContent=String(s.values[best]);$('resultRarity').textContent={ur:'伝説のご縁',ssr:'華やかなご縁',sr:'特別なご縁',r:'結ばれたご縁',n:'人生はつづく'}[r];if($('againSub'))$('againSub').textContent=nextLife+'回目の人生へ';
}
function loadImage(src){return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=src;});}
// Standalone PNG of the same card composition; no screen capture service or name upload.
export async function saveResultCard(s,config,{life,descriptor=null}){
 const e=descriptor||outcomeById(s.endingId),[image,emblem,frame]=await Promise.all([loadImage(e.image||outcomeImage(e,s.gender)),loadImage('/assets/love/result-cards/result-emblem.png'),loadImage(e.frame||'/assets/love/result-cards/result-frame.png')]),canvas=document.createElement('canvas');canvas.width=1000;canvas.height=1450;const c=canvas.getContext('2d');if(!c)throw new Error('Canvas unavailable');
 const gold='#ffe3a0',dark='#080d1c';c.fillStyle=dark;c.fillRect(0,0,1000,1450);
 const scale=1000/image.width;c.save();c.beginPath();c.rect(0,0,1000,850);c.clip();c.drawImage(image,(1000-image.width*scale)/2,65,image.width*scale,image.height*scale);c.restore();
 const shade=c.createLinearGradient(0,100,0,900);shade.addColorStop(0,'#080d1c30');shade.addColorStop(.4,'#080d1c20');shade.addColorStop(.8,'#080d1cf5');shade.addColorStop(1,dark);c.fillStyle=shade;c.fillRect(0,0,1000,1450);
 c.strokeStyle=gold;c.lineWidth=9;c.strokeRect(8,8,984,1434);c.strokeStyle='#a9814c';c.lineWidth=2;c.strokeRect(19,19,962,1412);
 const text=(value,x,y,size=28,col='#fff',weight=700)=>{c.font=`${weight} ${size}px -apple-system, "Hiragino Kaku Gothic ProN", sans-serif`;c.fillStyle=col;c.fillText(value,x,y);};
 text(config.title,60,75,31,gold);c.textAlign='right';text(life,940,75,27,gold);c.textAlign='left';
 const title=outcomeName(e,s.gender);c.drawImage(emblem,55,510,125,125);text(title,200,590,Math.min(78,730/title.length),gold,900);text(s.name+'　'+(e.age||32)+'歳の結末',200,640,Math.min(30,730/(s.name.length+8)));
 c.fillStyle='#090f21cc';c.fillRect(60,687,880,172);text(e.metricLabel||'婚活偏差値',80,725,27,gold);text(String(score(s)),80,825,110,gold);text(e.shareLabel||'この結末の全体設定割合',460,725,26,gold);text(e.share+'%',460,825,110,gold);
 const cx=215,cy=1005,radius=124;const pt=(i,r)=>{const a=-Math.PI/2+i*Math.PI/3;return [cx+Math.cos(a)*r,cy+Math.sin(a)*r];};
 const poly=points=>{c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();};
 c.strokeStyle='#cbb77c55';c.lineWidth=2;for(const r of [radius,radius*.75,radius*.5,radius*.25]){poly(Array.from({length:6},(_,i)=>pt(i,r)));c.stroke();}poly(s.values.map((v,i)=>pt(i,radius*(.1+.9*v/100))));c.fillStyle='#c6a35877';c.fill();c.strokeStyle=gold;c.lineWidth=4;c.stroke();
 config.stats.forEach((name,i)=>{const x=410+(i%2)*270,y=947+Math.floor(i/2)*72;text(name,x,y,28);text(grade(s.values[i]),x+110,y,42,color(s.values[i]));text(String(s.values[i]),x+170,y,35);});
 let y=1190;for(const h of s.history.filter(h=>h.choice).slice(-3)){text(h.age+'歳',70,y,26,gold);text(h.choice,200,y,Math.min(28,680/h.choice.length));y+=48;}
 const best=s.values.indexOf(Math.max(...s.values));text('いちばんの魅力　'+config.stats[best]+' '+s.values[best],70,1370,29,gold);text(config.title+' ／ ゲーム内の参考割合',70,1412,20,'#c5bed2');
 c.save();c.beginPath();c.rect(0,0,1000,1450);c.rect(35,35,930,1380);c.clip('evenodd');c.drawImage(frame,0,0,1000,1450);c.restore();
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw new Error('PNG export failed');
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=(s.game==='first'?'first-love-':'tamanokoshi-')+e.id+'.png';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
}
