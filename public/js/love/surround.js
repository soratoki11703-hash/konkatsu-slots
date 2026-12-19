// Decorative only: a shared radial burst for arrivals and the narrow cut-in bands.
export function surroundMarkup(){
  const rays=Array.from({length:48},(_,i)=>`<i style="--angle:${i*7.5}deg;--thickness:${2+i%5*2}px;--hue:${i*43%360}deg"></i>`).join('');
  const bolts=Array.from({length:8},(_,i)=>{
    const angle=i*Math.PI/4,c=Math.cos(angle),s=Math.sin(angle);
    const point=(r,offset=0)=>`${(500+c*r-s*offset).toFixed(1)},${(500+s*r+c*offset).toFixed(1)}`;
    return `<path d="M${point(180)} L${point(250,22)} L${point(280,-12)} L${point(350,28)} L${point(420,-20)} L${point(530,8)} M${point(350,28)} L${point(390,75)} L${point(450,95)}"/>`;
  }).join('');
  return `<div class="pachi-aura" aria-hidden="true"><div class="pachi-aura-lines">${rays}</div><svg class="pachi-lightning" viewBox="0 0 1000 1000" preserveAspectRatio="none" focusable="false"><g>${bolts}</g></svg><div class="pachi-spark-ring"></div></div>`;
}
