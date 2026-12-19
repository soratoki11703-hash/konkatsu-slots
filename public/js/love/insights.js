import {SPIN_RULES,score} from './engine.js?v=20261206-35';
import {WEALTH_ENDINGS,outcomeName,outcomeById} from './wealth-endings.js?v=20261206-35';
import {colorChances,endingChances,rankingRows} from './insight-data.js?v=20261206-35';
import {WEALTH_DRAMA_RULES} from './wealth-drama.js?v=20261206-33';
export const percent=p=>p>0&&p<.0001?'<0.01%':Number((p*100).toFixed(2))+'%';
export function mountInsights({getState,getRecords}){
 const phone=document.getElementById('phone');
 function dialog(id,title){const d=document.createElement('dialog');d.id=id;d.className='insight-dialog';d.setAttribute('aria-labelledby',id+'Title');d.innerHTML=`<h2 id="${id}Title">${title}</h2><div class="insight-content"></div><button class="primary insight-close" type="button">閉じる</button>`;d.querySelector('button').addEventListener('click',()=>d.close());phone.appendChild(d);return d;}
 const ranks=dialog('rankingDialog','婚活偏差値ランキング'),odds=dialog('oddsDialog','結末と確率');
 function openRanking(){
  const body=ranks.querySelector('.insight-content');body.innerHTML='<p class="insight-lead">婚活偏差値が高い順。同点は同順位です。<br>結末の種類は順位に影響しません。</p><p class="record-scope">この端末の完走記録 · 最新100件 · 最高99</p>';
  const rows=rankingRows(getRecords());
  if(!rows.length){const p=document.createElement('p');p.className='ranking-empty';p.textContent='まだ記録がありません。通常プレイを最後まで遊ぶと記録されます。';body.appendChild(p);}
  else{const list=document.createElement('ol');list.className='ranking-list';for(const record of rows){const li=document.createElement('li');li.dataset.place=String(record.rank);const rank=document.createElement('b');rank.className='ranking-place';rank.textContent=record.rank+'位';const details=document.createElement('div'),name=document.createElement('b'),ending=document.createElement('small');name.textContent=record.name;ending.textContent=outcomeName(outcomeById(record.endingId),record.gender);details.append(name,ending);const points=document.createElement('strong');points.className='ranking-score';points.textContent=String(record.score);li.append(rank,details,points);list.appendChild(li);}body.appendChild(list);}
  if(!ranks.open)ranks.showModal();
 }
 function openOdds(){
  const s=getState(),gender=s?.gender||document.querySelector('input[name="protagonist"]:checked')?.value||'male',current=s?endingChances(s):null;
  let html='<p class="insight-lead">結末は25種類。育った魅力と選択で、<br>どんなご縁に結ばれるかが変わります。</p><h3>結末の確率</h3><p class="table-caption">「全体設定」は選択を半々にした育成で近づくよう調整した目標割合。個人の固定確率ではありません。'+(s?'「今の能力」は現在の状態で最終抽選した場合。今後の成長や選択で変わります。':'')+'</p>';
  if(s)html+=`<p class="current-score">現在の婚活偏差値 <b>${score(s)}</b></p>`;
  html+='<table class="outcome-odds"><thead><tr><th>結末</th><th>全体設定</th>'+(current?'<th>今の能力</th>':'')+'</tr></thead><tbody>'+WEALTH_ENDINGS.map((e,i)=>`<tr data-ending="${e.id}"><th>${outcomeName(e,gender)}</th><td>${e.share}%</td>${current?`<td>${percent(current[i])}</td>`:''}</tr>`).join('')+'</tbody></table>';
  html+='<p class="odds-note">6つの魅力それぞれに相性があります。最後に25種類から1つを抽選します。登場人物・肩書き・家柄はゲーム内の架空設定です。添い遂げるを選ぶと今の相手の結末に42%を追加し、残り58%を通常抽選。別れると元の相手は出にくく、レアな結末が出やすくなります。表示割合はゲーム設定で、現実の職業・結婚の発生率ではありません。</p>';
  html+=`<h3>恋の波乱</h3><p class="odds-note">30歳で、26歳から今の相手との交際を続けており、フリーズ未発生なら${percent(WEALTH_DRAMA_RULES.chance)}で1回だけ発生。別の相手を選ばれる・浮気・親の反対・ライバルの4種類を等確率で抽選します。全人生の65%という意味ではありません。</p><p class="odds-note">向き合う選択は、選択による成長後の能力と関係性で抽選。関係をつなげたら42%の追加枠を継続し、別れたら外して新たな出会いへ。別の相手を選ばれた恋はその場では戻りません。同じ職業の別の人と出会う可能性は残ります。フリーズによる最上位確定は優先されます。</p>`;
  const normal=colorChances(false),rush=colorChances(true),names=['灰','白','青','緑','赤','金','虹'];
  html+='<h3>スロットの色</h3><p class="table-caption">1枠あたり・フリーズを除く</p><table><thead><tr><th>色</th><th>通常</th><th>モテ期</th></tr></thead><tbody>'+names.map((name,i)=>`<tr data-color="${i}"><th>${name}</th><td>${percent(normal[i])}</td><td>${percent(rush[i])}</td></tr>`).join('')+'</tbody></table>';
  html+=`<h3>特殊演出</h3><dl class="special-odds"><div><dt>モテ期到来</dt><dd>${percent(SPIN_RULES.rushChance)}<small>モテ期でない回転で抽選。開始した回を含め${SPIN_RULES.rushTurns}回、金・虹が出やすくなります。</small></dd></div><div><dt>フリーズ</dt><dd>${percent(SPIN_RULES.freezeChance)}<small>1人生あたり。開始時に抽選し、20歳以降のどこかで発生。全6枠虹・各+${SPIN_RULES.freezeGain}（上限100）。${outcomeName(WEALTH_ENDINGS[0],gender)}が確定します。</small></dd></div></dl>`;
  html+='<h3>婚活偏差値とは</h3><p class="odds-note">6つの魅力から算出するゲーム内スコア。35＋魅力の平均×0.65を四捨五入し、最高99。実際の人口を基準にした偏差値ではありません。順位はこの数値で決め、結末は別に抽選します。</p>';
  odds.querySelector('.insight-content').innerHTML=html;if(!odds.open)odds.showModal();
 }
 phone.addEventListener('click',e=>{const b=e.target.closest('[data-insight]');if(!b||b.disabled)return;if(b.dataset.insight==='ranking')openRanking();else if(b.dataset.insight==='odds')openOdds();});
 return {setBusy(busy){phone.querySelectorAll('.slot-tools button').forEach(b=>b.disabled=busy);}};
}
