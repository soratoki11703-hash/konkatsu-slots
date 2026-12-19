// この2作品のためのベクター挿絵。カード画像の保存時にもそのまま描画する。
export function art(game,id='a',mood=0,country=false,group=null){
 const first=game==='first',a=Array.from,seq=(n,cb)=>a({length:n},(_,i)=>cb(i)).join('');
 const rnd=i=>{const r=Math.sin(i*374.77+13*mood)*35781.253;return r-Math.floor(r);};
 const grad=(key,c,rad=false)=>{const g=rad?'radialGradient':'linearGradient';return `<${g} id="${id+key}" ${rad?'':'x2="0" y2="1"'}>${c.map((v,i)=>`<stop offset="${i/(c.length-1)}" stop-color="${v.slice(0,7)}" stop-opacity="${v.length===9?parseInt(v.slice(7),16)/255:1}"/>`).join('')}</${g}>`};
 const fill=k=>'url(#'+id+k+')';
 const star=(x,y,r,c='#fffbca')=>`<path transform="translate(${x} ${y}) scale(${r})" d="M0 -1 Q.08 -.11 .8 0Q.08 .08 0 1Q-.07 .11 -.8 0Q-.09 -.1 0 -1Z" fill="${c}"/>`;
 const sky=first?['#7373ac','#e49da3','#ffc88e','#fff3c2']:['#0d1543','#33429a','#9667a3','#ffab84'];
 let body=`<defs>${grad('s',sky)}${grad('glow',['#fff8caed','#ffe39d60','#ffc78800'],true)}
 ${grad('water',['#f5958d','#b28aaa','#535281'])}${grad('hill',['#7892ac','#3e4378'])}
 ${grad('b',['#fff8cb','#ecc076','#a45967'])}${grad('roof',['#1b2256','#634678','#241744'])}
 ${grad('pink',['#f9c2c0','#f18f9e','#aa517b'])}${grad('cloud',['#ffd2ac','#a76898','#68518f','#493775'])}
 </defs><path fill="${fill('s')}" d="M0 0H800V420H0Z"/>`;
 if(!first){
   const tower=(x,y,w,h,small=false)=>`<g transform="translate(${x} ${y})">
     <path fill="${fill('b')}" d="M${-w/2} 0h${w}v${h}h${-w}Z"/><path fill="#67395b" opacity=".45" d="M${w*.16} 0H${w/2}v${h}H${w*.08}Z"/>
     ${seq(3,i=>`<path d="M${-w*.38+i*w*.26} 11q${w*.08} -10 ${w*.16} 0v${w*.34}h-${w*.16}Z" fill="${i===1?'#fffee3':'#513052'}"/>`)}
     <path d="M${-w*.65} 1Q-6 -15 0 ${-w*1.22}Q9 -15 ${w*.65} 1Z" fill="${fill('roof')}" stroke="#f9cf77" stroke-width="1.5"/>
     <path d="M0 ${-w*1.17}v-22" stroke="#fce392" stroke-width="1.5"/><path fill="#ff9566" d="M0 ${-w*1.17-21}q13 4 22 1q-7 9-22 9Z"/>
     <path stroke="#fff5aa" stroke-width="4" d="M-${w*.58} 3h${w*1.16}M-${w*.55} ${h*.64}h${w*1.1}"/>
     ${small?'':star(0,-w*1.17-23,7)}</g>`;
   const cloud=(x,y,r,c)=>`<g transform="translate(${x} ${y}) scale(${r})"><path fill="${c}" d="M-175 80Q-185 11-116 19Q-95-36-34-19Q0-88 61-51Q84-39 84-6Q151-16 161 45L210 185H-207Z"/></g>`;
   const balloon=(x,y,r,c)=>`<g transform="translate(${x} ${y}) scale(${r})">
   <path fill="${c}" stroke="#ffc983" stroke-width="2" d="M-6 19C-67-44 65-46 7 19Z"/><path fill="#ffefbd" d="M-3 19C-31-42 32-42 3 19Z"/><path d="M-6 19l3 10h6l4-10Z" fill="#593552" stroke="#f6ac64"/><path d="M-22-3Q0 6 23-3" stroke="#f7be75" fill="none"/></g>`;
   body+=`<circle fill="${fill('glow')}" cx="511" cy="147" r="207"/><circle cx="505" cy="143" r="98" fill="#fff2bd"/>
    <path fill="#f8b777" opacity=".38" d="M526 47q-71 62-27 138q38 57 91 6A98 98 0 0 1 526 47"/>
    ${seq(128,i=>star(rnd(i+1)*800,rnd(i+354)*275,i%11?1+rnd(93+i)*2.7:6+rnd(i+14)*5))}
    <path d="M24 238Q179 93 673 53Q822 49 699 108" fill="none" stroke="#ffedb3" stroke-width="1.3" opacity=".64" stroke-dasharray="4 7"/>
    ${cloud(40,300,1.4,fill('cloud'))+cloud(280,340,1.1,fill('cloud'))+cloud(741,295,1.3,fill('cloud'))+cloud(563,323,.83,fill('cloud'))}
    ${balloon(138,139,.92,'#bb465d')+balloon(230,201,.51,'#665383')+balloon(678,179,1.19,'#ce5e65')+balloon(746,124,.42,'#bc8898')}
    <path d="M242 276Q400 250 562 273L520 307L489 316L477 346L459 329L430 376L402 349L386 390L344 332L321 347L309 313L276 309Z" fill="${fill('roof')}"/>
    <path fill="#392550" d="M286 294l75 27 25 68-43-56-23 14-11-33ZM434 298l77-9-34 54-16-16-30 48Z"/>
    <ellipse cx="403" cy="273" rx="161" ry="27" fill="#5f4168" stroke="#f2ae69" stroke-width="4"/>
    ${tower(352,161,35,95)+tower(445,154,40,100)+tower(398,122,52,114)+tower(305,215,30,45,true)+tower(490,204,30,59,true)}
    <path d="M318 209h154v62H318Z" fill="${fill('b')}"/><path fill="${fill('roof')}" stroke="#ffe496" stroke-width="2" d="M299 211l42-46h117l32 46Z"/>
    ${tower(337,205,32,70,true)+tower(463,205,32,70,true)}
    <path d="M356 275v-64l44-48 44 48v64Z" fill="#ffe492" stroke="#faac5b" stroke-width="3"/>
    <path d="M349 214l51-55 51 55" fill="none" stroke="#4c2e5a" stroke-width="9"/>
    <path d="M382 278v-39q18-29 36 0v39" fill="#653450"/><path d="M386 277v-36q14-24 28 0v36" fill="#fffbd9"/>
    <circle cx="400" cy="205" r="12" fill="#562d5c" stroke="#fff4cf" stroke-width="3"/>${star(400,205,11)}
    ${seq(19,i=>`<path transform="translate(${i<10?251+i*12:440+(i-9)*12} ${268+rnd(i)*13}) scale(${.52+rnd(i+1)*.65})" d="M0 0L-13-5-9-7-15-14-6-12-11-23-5-22 0-43 8-20 4-21 14-10 8-11 15-3Z" fill="${['#184866','#246379','#356c7e'][i%3]}"/>`)}
    <path d="M400 269C401 313 674 293 510 356S256 317 211 429" fill="none" stroke="#ffcf74" stroke-width="12" opacity=".45"/><path d="M400 269C401 313 674 293 510 356S256 317 211 429" fill="none" stroke="#fff2b0" stroke-dasharray="6 5" stroke-width="5"/>
    ${cloud(105,423,1.14,fill('cloud'))+cloud(575,440,1.2,fill('cloud'))+cloud(660,425,1.2,fill('cloud'))+cloud(-25,396,.98,'#463572')+cloud(819,405,1.11,'#463572')}
    ${seq(50,i=>star(rnd(i+55)*800,270+rnd(i+141)*150,1+rnd(i+120)*7))}`;
 }else{
    body+=`<circle cx="500" cy="227" r="215" fill="${fill('glow')}"/><circle cx="500" cy="227" r="65" fill="#fffbd4"/>
    ${seq(24,i=>`<path d="M${rnd(i+2)*850-110} ${rnd(i+62)*160+57}q37 -5 ${rnd(i+27)*125+78} -4q-78 7 -137 5" fill="#ffe3c5" opacity=".56"/>`)}
    <path fill="#be91a0" d="M0 223L133 159L191 194L245 172L310 217L366 203L460 248L543 219L579 225L679 149L735 194L800 155V300H0Z"/>
    <path fill="${fill('hill')}" d="M0 186L235 238L308 226L365 246L460 257L556 240L621 220L649 230L800 178V300H0Z"/>
    ${seq(55,i=>{const h=rnd(i+40)*(country?19:57)+10;return `<path fill="${['#6a6290','#86749a','#a67992'][i%3]}" d="M${i*15} 279v-${h}h${12+rnd(i+78)*18}v${h}Z"/>`;})}
    <path fill="${fill('water')}" d="M0 267H800V371H0Z"/>
    ${seq(77,i=>`<rect x="${rnd(i+1)*800}" y="${269+rnd(i+100)*87}" width="${6+rnd(i+2)*63}" height="${rnd(i+3)*3}" fill="#ffdbab" opacity="${rnd(i+23)*.64}"/>`)}
    <path d="M462 271h92l-51 6 48 4-70 7 57 7-82 11 67 5-59 9 32-10-55-7 50-14-40-7 31-6Z" fill="#ffe5aa" opacity=".85"/>
    <g fill="#443c67"><path d="M0 379Q407 318 800 345V420H0Z"/><path d="M0 314L800 310V319L0 322Z"/>
     ${seq(13,i=>`<path d="M${67*i} 295h6v75h-6Z"/>`)}<path d="M0 297L800 294V299L0 303Z"/></g>
    <path d="M0 388Q450 337 800 361" stroke="#b67a93" stroke-width="8" fill="none"/>
    <path d="M151 210Q194 143 142 82L42 17M165 118L287 69M127 78L-22 101M630 0L714 35L800 206" stroke="#493650" fill="none" stroke-width="17"/>
    <path d="M-16 435C202 244 153 153 279 66Q188 97 116 204L125 97L60 22L-10 33Q130 169 -4 313Z" fill="#392f51"/>
    ${seq(130,i=>{const x=rnd(i+9)*876-35,y=33+Math.pow((x-444)/426,2)*119-rnd(i+180)*129;return `<circle cx="${x}" cy="${y}" r="${12+rnd(66+i)*44}" fill="${['#9d517a','#c1698a','#eb8e9b','#f7adb5','#f7c2bf'][Math.floor(rnd(49+i)*5)]}"/>`})}
    ${seq(255,i=>{const x=rnd(12+i)*825;return `<ellipse cx="${x}" cy="${53+Math.pow((x-444)/426,2)*108-rnd(124+i)*116}" rx="${rnd(144+i)*6+3}" ry="5" fill="#ffded0" opacity=".7"/>`})}
    <path d="M195 182C242 139 316 154 311 186S225 187 283 161Q349 130 421 138" fill="none" stroke="#fff4d8" stroke-dasharray="6 6" stroke-width="2"/>
    <g transform="translate(421 139) rotate(-14)"><path fill="#fffbe4" d="M-16 -25L100 -9 9 21 18 1Z"/><path fill="#db9593" d="M-16-25L100-9 11-5 9 21 1-6Z"/><path fill="#ffe1b9" d="M1-6L100-9 18 1Z"/></g>
    <g fill="#312a50" transform="translate(381 350)">
     <circle cx="-23" cy="-96" r="13"/><path d="M-36-85Q-23-92-11-85L8-43L1-39L-10-58-5-41-11-3-3 0-22 0-21-34-31-3-29 1-46 3-40-3-37-44-44-38-47-46Z"/>
     <circle cx="24" cy="-88" r="12"/><path d="M12-92Q25-109 36-91L43-59 33-63 48-25 35-24 34-4 42 0H26L24-24H20L17 0H4L10-4 11-25 3-26 16-63 6-38-1-42 12-75Z"/>
    </g>
    ${seq(85,i=>`<path transform="translate(${rnd(i+503)*820} ${80+rnd(189+i)*340}) rotate(${i*135}) scale(${rnd(i+283)*.97+.25})" d="M0-9Q-13 2 0 8Q11 4 0-9Z" fill="${['#ffebce','#ffe3eb','#ff99ac'][i%3]}"/>`)}`;
 }
 // 結末を表す9つの紋章。宝物や計画の種類をひと目で識別できるようにする。
 if(group){
  const signs={
   table:'<path d="M-35 13Q-35-17 0-20Q35-17 35 13ZM-41 20H41L32 27H-32ZM0-20v-6"/><circle cy="-30" r="5" fill="#ffdaa0"/><path d="M-24 1Q-22-7-14-9"/>',
   travel:'<path d="M-35 10L0-38V10ZM8-28V10H34ZM-40 17H41L28 31H-26Z"/><path d="M-26 39Q-18 33-9 39Q0 45 9 39Q17 33 26 39" fill="none"/>',
   garden:'<path d="M0 14v25Q-33 36-32 15Q-7 15 0 37Q5 17 32 16Q32 35 0 39"/><path d="M0-29C16-50 34-29 20-15C42-13 28 13 10 4C16 25-16 25-10 4C-28 13-42-13-20-15C-34-29-16-50 0-29Z"/><circle cy="-10" r="8" fill="#ffce7f"/>',
   show:'<path d="M-16 18V-24L29-35V7M-15-9L29-20" stroke-width="6"/><ellipse cx="-28" cy="21" rx="13" ry="10" fill="#ffc878"/><ellipse cx="17" cy="10" rx="13" ry="10" fill="#ffc878"/>',
   gift:'<path d="M-30 0V33H30V0ZM-36-13H36V1H-36ZM-6-12V33H6V-12ZM0-13C-56-9-22-66 0-13C22-66 56-9 0-13Z"/>',
   plane:'<path d="M-42-7L39-32L13 32L-3 13L-19 26L-18 7Z"/><path d="M-19 26L-12 5L39-32L-3 13M-18 7L39-32" fill="none"/>',
   marble:'<circle r="33" fill="#649fc7"/><path d="M-30 12Q-2 29 18-26Q5 8 32-4Q23 29-2 32Z" fill="#39518d"/><path d="M-22-9Q-19-18-11-21" stroke-width="6"/><circle cx="-6" cy="-7" r="3" fill="white"/>',
   bell:'<path d="M-33 17L-23 4Q-26-26 0-27Q26-26 23 4L33 17ZM-35 22H35M-8 28Q0 45 8 28M-6-28Q0-46 6-28"/><path d="M-14-5Q-15-13-8-16"/>',
   leaf:seq(4,i=>`<path transform="rotate(${i*90})" fill="#659b86" d="M0-1Q-28-21-16-33Q-8-40 0-30Q8-40 16-33Q28-21 0-1Z"/>`)
  };
  if(signs[group])body+=`<g transform="translate(701 255) rotate(-8)">
    <path d="M-41 29L-53 94L-17 73L0 99L19 73L53 94L41 29Z" fill="#a33c51" stroke="#ffe0aa" stroke-width="3"/>
    <circle r="65" fill="#262344" stroke="#ffe2a8" stroke-width="5"/>
    <circle r="56" stroke="#e8b885" stroke-width="2" stroke-dasharray="4 4" fill="none"/>
    <g stroke="#ffedbc" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.5" fill="#bd716866">${signs[group]}</g></g>`;
 }
 return `<svg viewBox="0 0 800 420" width="800" height="420" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" preserveAspectRatio="xMidYMid slice">${body}</svg>`;
}
