import {prizeSound} from './prize-sounds.js?v=prize-2';

const preference = 'life-slot-sound-v1';

// スイッチの接点、樹脂の戻り、筐体の振動を短い減衰音で重ねる。
// 時刻(秒)、強さ、共振周波数、減衰時間。抽選と独立した固定のノイズを使う。
const strikes = {
  button: [[0, .33, 810, .006], [.031, .23, 1260, .004]],
  confirm: [[0, .36, 545, .009], [.043, .28, 930, .006]],
  lever: [[0, .38, 490, .009], [.021, .26, 1020, .005], [.054, .42, 178, .022]],
  stop: [[0, .34, 780, .007], [.009, .39, 235, .016], [.032, .19, 1120, .004]],
  latch: [[0, .29, 1180, .006], [.016, .28, 710, .008], [.05, .44, 196, .019], [.078, .20, 570, .007]],
};

function mechanism(ctx, kind) {
  const rate = ctx.sampleRate;
  const motor = kind === 'motor';
  const buffer = ctx.createBuffer(1, Math.round(rate * (motor ? .48 : .18)), rate);
  const data = buffer.getChannelData(0);
  let seed = 217;
  function noise() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 2147483648 - 1;
  }
  function impact(time, volume, hz, decay) {
    const start = Math.round(time * rate);
    const end = Math.min(data.length, start + Math.ceil(6 * decay * rate));
    let filtered = 0;
    for (let i = start; i < end; i++) {
      const t = (i - start) / rate;
      filtered += .46 * (noise() - filtered);
      const angle = 2 * Math.PI * hz * t;
      const body = .55 * Math.sin(angle) + .26 * Math.sin(angle * 2.73);
      const snap = 1.5 * filtered * Math.exp(-t * 270);
      data[i] += volume * Math.min(1, t * 3500) * Math.exp(-t / decay) * (body + snap);
    }
  }
  if (motor) {
    // 歯車の刻みと低い回転音。周期の両端を合わせ、回転中だけ繰り返す。
    for (let i = 0; i < data.length; i++) {
      const phase = 2 * Math.PI * i / data.length;
      data[i] = .024 * Math.sin(60 * phase + .55 * Math.sin(3 * phase))
        + .014 * Math.sin(113 * phase) + .007 * noise();
    }
    for (let i = 0; i < 12; i++) {
      impact(i * .04, i % 3 ? .075 : .12, 515 + i % 4 * 29, .005);
      impact(i * .04 + .014, .043, 1150, .003);
    }
  } else {
    for (const hit of strikes[kind]) impact(...hit);
  }
  return buffer;
}

// 機械音と当たり音が重なった時だけピークを丸める。通常のクリック音はそのまま通す。
function output(ctx) {
  if (!ctx.createWaveShaper) return ctx.destination;
  const limiter = ctx.createWaveShaper();
  limiter.curve = Float32Array.from({length: 1025}, (_, i) => {
    const x = i / 512 - 1;
    const excess = Math.abs(x) - .68;
    return excess <= 0 ? x : Math.sign(x) * (.68 + .28 * Math.tanh(excess / .28));
  });
  limiter.connect(ctx.destination);
  return limiter;
}

export function createStorySound(win = window) {
  const doc = win.document;
  const Context = win.AudioContext || win.webkitAudioContext;
  let enabled = true;
  try { enabled = win.localStorage.getItem(preference) !== 'off'; } catch {}
  let ctx, mix, rolling, prize, away = false;
  const buffers = new Map();
  const voices = new Set();

  function play(kind, speed = 1, volume = 1, render = mechanism) {
    if (!enabled || away || doc.hidden || !Context) return;
    try {
      ctx ??= new Context();
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
      if (!buffers.has(kind)) buffers.set(kind, render(ctx, kind));
      const source = ctx.createBufferSource();
      source.buffer = buffers.get(kind);
      source.loop = kind === 'motor';
      source.playbackRate.value = speed;
      const gain = ctx.createGain();
      gain.gain.value = volume;
      source.connect(gain);
      mix ??= output(ctx);
      gain.connect(mix);
      const v = {source, gain};
      source.onended = () => {
        voices.delete(v);
        source.disconnect();
        gain.disconnect();
      };
      source.start();
      voices.add(v);
      return v;
    } catch { /* 音を使えない環境でもゲームの進行は止めない。 */ }
  }
  function stop(v) {
    if (!v || !voices.delete(v)) return;
    const now = ctx.currentTime;
    v.gain.gain.setTargetAtTime(0, now, .004);
    v.source.stop(now + .022);
  }
  function accent(kind, speed = 1) {
    // 複数の当たりが続いても、直前の余韻を何重にも重ねない。
    stop(prize);
    prize = play(kind, speed, 1, prizeSound);
  }
  function stopWheel() { stop(rolling); rolling = null; }
  function silence() {
    for (const v of voices) stop(v);
    rolling = null;
  }
  doc.addEventListener('visibilitychange', () => { if (doc.hidden) silence(); });
  win.addEventListener('pagehide', () => { away = true; silence(); });
  win.addEventListener('pageshow', () => { away = false; });

  // click に一本化し、タップ・キーボード・ラベル経由の操作で二重に鳴らさない。
  // composedPath で遊び方や結果画面の Shadow DOM 内のボタンも拾う。
  doc.addEventListener('click', event => {
    const el = event.composedPath().find(n => n.matches?.('button, a[href], summary, input[type=radio]'));
    if (!el || el.matches(':disabled, [aria-disabled=true], .sound-toggle')) return;
    if (el.matches('#spin, [data-roll], .demo-return button:last-child')) return;
    play(el.matches('#startButton, .choice, #finishButton') ? 'confirm' : 'button');
  }, true);

  function refresh() {
    for (const b of doc.querySelectorAll('.sound-toggle')) {
      b.setAttribute('aria-pressed', String(enabled));
      b.querySelector('span').textContent = enabled ? '音 ON' : '音 OFF';
    }
  }
  win.addEventListener('storage', e => {
    if (e.key !== preference) return;
    enabled = e.newValue !== 'off';
    if (!enabled) silence();
    refresh();
  });
  function toggle() {
    enabled = !enabled;
    try { win.localStorage.setItem(preference, enabled ? 'on' : 'off'); } catch {}
    refresh();
    if (enabled) play('button');
    else silence();
  }
  function control(parent) {
    if (!Context) return;
    const button = doc.createElement('button');
    button.type = 'button';
    button.className = 'text-button sound-toggle';
    button.setAttribute('aria-label', '効果音');
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l6-5v16l-6-5H3Z" fill="currentColor" stroke="none"/><path class="waves" d="M16 8q4 4 0 8M19 5q7 7 0 14"/><path class="cross" d="m16 9 6 6m0-6-6 6"/></svg><span></span>';
    button.onclick = toggle;
    if (parent.tagName === 'FORM') parent.prepend(button);
    else parent.append(button);
    refresh();
  }
  return {
    control, stopWheel,
    lever() { stop(prize); play('lever'); },
    spin() {
      stopWheel();
      rolling = play('motor');
    },
    land(index, tier, gain, freeze) {
      if (index === 5) stopWheel();
      else if (rolling) rolling.gain.gain.setTargetAtTime(1 - (index + 1) * .11, ctx.currentTime, .025);
      play(tier >= 5 || index === 5 ? 'latch' : 'stop', [1, .96, 1.04, .98, 1.02, .9][index]);
      // 能力値の上限で加算が小さくなった時は、実際に表示した数字に合わせる。
      if (gain >= 15 && freeze && index < 5) accent('freezeStep', [1, 1.125, 1.25, 1.5, 1.875][index]);
      else if (gain >= 15) accent('rainbowHit');
      else if (gain >= 10) accent('goldHit');
      else if (gain >= 7) accent('redHit');
    },
    special(kind) {
      play('latch', kind === 'freeze' ? .72 : kind === 'rush' ? .86 : 1.1, .85);
      if (kind !== 'end') accent(kind);
    },
  };
}
