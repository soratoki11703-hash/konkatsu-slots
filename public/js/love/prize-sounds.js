// カットインの予告音と、実際の数字が止まる時の当たり音。
// すべて一度だけ再生する。単位は秒、周波数は Hz。
const durations = {
  gold: .78, rainbow: .89, freeze: .89, rush: 1.08,
  redHit: .26, goldHit: .43, rainbowHit: .59, freezeStep: .26,
};

export function prizeSound(ctx, kind) {
  const rate = 24000;
  const buffer = ctx.createBuffer(1, Math.round(rate * durations[kind]), rate);
  const samples = buffer.getChannelData(0);
  const tau = Math.PI * 2;
  const pitchScale = .66; // 当たり音全体の音程を約5度下げる。

  // 重い役物の落下音。低い打撃に、スマホでも残る胴鳴りと金属の振動を重ねる。
  function slam(at, hz, strength, decay) {
    const first = Math.round(at * rate);
    const count = Math.min(samples.length - first, Math.round(5 * decay * rate));
    const fade = Math.exp(-1 / (decay * rate));
    const drop = Math.exp(-1 / (.023 * rate));
    let phase = 0, amp = 1, bend = 1, rumble = 0, seed = 137;
    for (let i = 0; i < count; i++) {
      const t = i / rate;
      phase += tau * (hz + 137 * bend + 46 * amp * amp) / rate;
      const body = Math.sin(phase) + .53 * Math.sin(2 * phase) + .38 * Math.sin(3 * phase);
      const ring = Math.sin(tau * hz * 3.89 * t) + .56 * Math.sin(tau * hz * 6.23 * t);
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const noise = seed / 2147483648 - 1;
      rumble += .092 * (noise - rumble);
      const crunch = .53 * noise * bend + (1.58 + .7 * amp) * rumble;
      const impact = .74 * body + .4 * ring * amp + crunch;
      samples[first + i] += strength * amp * Math.min(1, i / 39) * impact;
      amp *= fade;
      bend *= drop;
    }
  }

  // 高速でせり上がって高音に張り付く電子音。途中から細かな揺れを加える。
  function sweep(at, length, from, to, volume) {
    const first = Math.round(at * rate);
    const count = Math.round(length * rate);
    let phase = 0;
    for (let i = 0; i < count; i++) {
      const x = i / count;
      const hz = pitchScale * (to + (from - to) * (1 - x) ** 3);
      phase += tau * hz / rate;
      const vibrato = .45 * x * Math.sin(95 * i / rate);
      const wave = .62 * Math.sin(phase + vibrato) + .23 * Math.sin(phase * 2.007)
        + .13 * Math.sin(phase * 3.01) + .54 * Math.sin(phase / 2)
        + .55 * Math.sin(phase / 4 + .65 * Math.sin(163 * i / rate));
      const env = Math.min(1, i / (.003 * rate), (1 - x) * 5);
      samples[first + i] += volume * wave * env;
    }
  }

  // 接点の音を残し、その直後に金属的な高い倍音を響かせる。
  function bell(at, hz, volume, decay = .064) {
    const first = Math.round(at * rate);
    const count = Math.min(samples.length - first, Math.ceil(6 * decay * rate));
    const step = Math.exp(-1 / (rate * decay));
    let amp = volume * .74;
    for (let i = 0; i < count; i++) {
      const phase = tau * hz * pitchScale * i / rate;
      const wave = Math.sin(phase) + .45 * Math.sin(phase * 2.014)
        + .32 * Math.sin(phase * 3.55) * (amp / volume);
      samples[first + i] += amp * wave * Math.min(1, i / (.0015 * rate));
      amp *= step;
    }
  }
  function sparks(at, spacing, pitches, volume) {
    pitches.forEach((hz, i) => bell(at + i * spacing, hz, volume, .053));
  }

  // 当たりの予告だけに重ねる、細かく脈打つ二重の上昇音。
  function flare(at, length, hz) {
    const count = Math.round(length * rate);
    const first = Math.round(at * rate);
    let phase = 0;
    for (let i = 0; i < count; i++) {
      const t = i / rate;
      const x = i / count;
      const pulse = (t * 14 + 8 * t * t) % 1;
      const pitch = pitchScale * hz * (1 - .66 * (1 - x) ** 5 - .1 * (1 - pulse) ** 2);
      phase += tau * pitch / rate;
      const wave = Math.sin(phase) + .8 * Math.sin(phase * 1.013) + .5 * Math.sin(phase * 1.998);
      const env = (.2 + .8 * Math.sin(Math.PI * pulse)) * Math.min(1, x * 18, (1 - x) * 2.7);
      const growl = Math.sin(phase / 4) + .65 * Math.sin(phase / 4.18);
      samples[first + i] += (.048 * wave + .086 * growl) * env;
    }
  }

  switch (kind) {
    case 'gold':
      slam(.008, 74, .25, .125);
      slam(.332, 61, .23, .158);
      flare(.12, .58, 1318);
      sweep(.015, .16, 305, 980, .10);
      sweep(.15, .34, 530, 1568, .115);
      bell(.34, 784, .16, .106);
      sparks(.36, .056, [1175, 1568, 1976, 2350], .093);
      break;
    case 'rainbow':
      slam(.008, 70, .267, .112);
      slam(.244, 52, .185, .085);
      slam(.382, 56, .283, .19);
      flare(.2, .63, 1568);
      for (let i = 0; i < 3; i++) sweep(.012 + i * .083, .099, 420, 1200 + i * 260, .12);
      sweep(.26, .34, 530, 2093, .095);
      bell(.37, 523, .17, .13);
      bell(.37, 1047, .13, .116);
      sparks(.39, .041, [1319, 1568, 2093, 2637, 2093, 1568, 2093], .10);
      break;
    case 'freeze':
      slam(.006, 82, .18, .05);
      slam(.36, 49, .343, .198);
      // 吸い込まれる音と、一瞬の間を挟んだ解除音。
      sweep(.01, .225, 1780, 85, .14);
      flare(.35, .52, 1320);
      sweep(.36, .13, 360, 58, .19);
      sweep(.37, .25, 260, 1760, .106);
      sparks(.43, .044, [440, 880, 1320, 1760, 2640], .15);
      break;
    case 'rush':
      slam(.61, 58, .28, .165);
      for (let i = 0; i < 4; i++) {
        slam(.008 + i * .15, 72 - i * 4, .165, .074);
        sweep(.015 + i * .15, .134, 360 + i * 65, 920 + i * 125, .11);
        bell(.09 + i * .15, 660 + i * 110, .10);
      }
      flare(.52, .53, 1245);
      sweep(.62, .24, 455, 1661, .108);
      sparks(.675, .054, [831, 1245, 1661, 2490], .114);
      break;
    case 'redHit':
      slam(.008, 89, .17, .063);
      sweep(.018, .066, 580, 1090, .073);
      bell(.061, 1380, .113, .038);
      break;
    case 'goldHit':
      slam(.008, 70, .27, .114);
      sweep(.02, .126, 480, 1480, .106);
      bell(.105, 740, .155, .079);
      sparks(.12, .046, [1109, 1480, 2217], .105);
      break;
    case 'rainbowHit':
      slam(.008, 65, .24, .075);
      slam(.155, 53, .286, .154);
      flare(.09, .43, 1568);
      sweep(.015, .095, 535, 1320, .12);
      sweep(.104, .16, 800, 2093, .10);
      bell(.17, 784, .153, .094);
      sparks(.18, .038, [1047, 1319, 1568, 2093, 2637, 2093], .107);
      break;
    case 'freezeStep':
      slam(.009, 67, .203, .069);
      bell(.017, 660, .15, .049);
      bell(.044, 1320, .094, .041);
      break;
  }
  // 筐体の中で不規則に反射する余韻を足し、最後の45msで滑らかに消す。
  for (const [delay, amount] of [[.023, .26], [.057, -.23], [.089, .18]]) {
    const offset = Math.round(rate * delay);
    for (let i = offset; i < samples.length; i++) samples[i] += amount * samples[i - offset];
  }
  for (let i = 0; i < samples.length; i++) {
    const fade = Math.min(1, (samples.length - i) / (.045 * rate));
    samples[i] = .36 * Math.tanh(samples[i] / .36) * fade;
  }
  return buffer;
}
