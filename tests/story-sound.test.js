import test from 'node:test';
import assert from 'node:assert/strict';
import {prizeSound} from '../public/js/love/prize-sounds.js';
import {createStorySound} from '../public/js/love/story-sound.js';

function browser(settings = new Map()) {
  const win = new EventTarget();
  const doc = win.document = new EventTarget();
  const buttons = [], requests = [], starts = [];
  win.localStorage = {
    getItem: key => settings.get(key),
    setItem: (key, value) => settings.set(key, value),
  };
  win.fetch = path => requests.push(path);
  doc.createElement = () => ({
    setAttribute(key, value) { this[key] = value; },
    querySelector: () => ({}),
  });
  doc.querySelectorAll = () => buttons;
  function control(sound) {
    sound.control({append: button => buttons.push(button)});
    return buttons.at(-1);
  }
  function click(...selectors) {
    const event = new Event('click');
    const control = {matches: list => list.split(', ').some(s => selectors.includes(s))};
    event.composedPath = () => [{}, control, doc, win];
    doc.dispatchEvent(event);
  }
  class Source {
    playbackRate = {};
    connect() {}
    disconnect() {}
    start() { starts.push(this); }
    stop() { this.stopped = true; this.onended(); }
  }
  win.AudioContext = class {
    state = 'running';
    currentTime = 0;
    sampleRate = 44100;
    createGain() { return {gain: {setTargetAtTime() {}}, connect() {}, disconnect() {}}; }
    createWaveShaper() { return win.limiter = {connect() {}}; }
    createBufferSource() { return new Source(); }
    createBuffer(channels, size, rate) {
      const samples = new Float32Array(size);
      return {getChannelData: () => samples, duration: size / rate};
    }
  };
  const loops = () => starts.filter(source => source.loop && !source.stopped);
  return {win, doc, control, click, requests, starts, loops};
}

test('Each button plays a single short mechanical click, with no backing track', () => {
  const {win, click, requests, starts, loops} = browser();
  createStorySound(win);
  assert.equal(starts.length, 0);
  click('button', '#startButton');
  click('button', '.choice');
  click('button', '#eventNext');
  click('input[type=radio]');
  click('a[href]');
  assert.equal(starts.length, 5);
  for (const source of starts) {
    assert.ok(source.buffer.duration <= .2);
    assert.ok(source.buffer.getChannelData(0).some(v => Math.abs(v) > .1));
  }
  click('button', ':disabled');
  click('button', '.sound-toggle');
  click('button', '#spin');
  click('button', '[data-roll]');
  assert.equal(starts.length, 5);
  assert.equal(loops().length, 0);
  assert.deepEqual(requests, []);
});

test('Only the motor loops, from spin until the last reel lands or spin is interrupted', () => {
  const {win, loops, starts, requests} = browser();
  const sound = createStorySound(win);
  sound.lever();
  sound.spin();
  for (let i = 0; i < 6; i++) {
    assert.equal(loops().length, 1);
    sound.land(i, 2, 3);
  }
  assert.equal(starts.length, 8);
  assert.equal(loops().length, 0);
  sound.spin();
  sound.spin();
  assert.equal(loops().length, 1);
  sound.stopWheel();
  assert.equal(loops().length, 0);
  sound.special('end');
  assert.equal(starts.length, 11);
  assert.ok(starts.at(-1).buffer.duration <= .2);
  assert.deepEqual(requests, []);
});

test('Muting stops all sounds and persists across games without restarting the motor', () => {
  const settings = new Map();
  const a = browser(settings);
  const sound = createStorySound(a.win);
  sound.spin();
  a.control(sound).onclick();
  assert.equal(a.loops().length, 0);
  const b = browser(settings);
  const other = createStorySound(b.win);
  const button = b.control(other);
  assert.equal(button['aria-pressed'], 'false');
  b.click('button');
  other.lever();
  other.spin();
  other.land(2, 5, 12);
  other.special('rainbow');
  assert.equal(b.starts.length, 0);
  button.onclick();
  assert.equal(b.starts.length, 1);
  assert.equal(b.loops().length, 0);
});

test('Returning to a hidden or cached page never restarts sound', () => {
  const {win, doc, loops, starts} = browser();
  const sound = createStorySound(win);
  sound.spin();
  doc.hidden = true;
  doc.dispatchEvent(new Event('visibilitychange'));
  assert.equal(loops().length, 0);
  sound.land(3, 6, 18);
  doc.hidden = false;
  doc.dispatchEvent(new Event('visibilitychange'));
  assert.equal(starts.length, 1);
  sound.spin();
  win.dispatchEvent(new Event('pagehide'));
  win.dispatchEvent(new Event('pageshow'));
  assert.equal(loops().length, 0);
});

test('Unavailable audio or storage never prevents play', () => {
  for (const mode of ['missing', 'blocked']) {
    const {win, starts, click} = browser();
    if (mode === 'missing') delete win.AudioContext;
    else win.AudioContext = class { constructor() { throw Error(); } };
    delete win.localStorage;
    const sound = createStorySound(win);
    click('button');
    sound.lever();
    sound.spin();
    sound.special('freeze');
    sound.land(5, 6);
    sound.stopWheel();
    assert.equal(starts.length, 0);
  }
});


test('Specials have four distinct one-shot signals, separate from the mechanical latch', () => {
  const {win, starts, loops, requests} = browser();
  const sound = createStorySound(win);
  const signals = new Set();
  for (const kind of ['gold', 'rainbow', 'freeze', 'rush']) {
    sound.special(kind);
    const cue = starts.at(-1);
    assert.equal(starts.at(-2).buffer.duration, .18);
    assert.ok(cue.buffer.duration >= .5 && cue.buffer.duration <= 1.1);
    const samples = cue.buffer.getChannelData(0);
    assert.ok(samples.some(x => Math.abs(x) > .15));
    assert.ok(samples.every(x => Math.abs(x) <= .361));
    signals.add(samples.slice(500, 700).join(','));
  }
  assert.equal(signals.size, 4);
  const {curve} = win.limiter;
  assert.equal(curve[512], 0);
  assert.equal(curve[768], .5);
  assert.ok(curve.every(x => Math.abs(x) < .95));
  assert.equal(loops().length, 0);
  assert.deepEqual(requests, []);
});

test('A high number triggers its own hit and respects the actual gain after capping', () => {
  const {win, starts} = browser();
  const sound = createStorySound(win);
  for (const [tier, gain, expected] of [[3,6,0],[5,0,0],[4,7,.26],[4,9,.26],[5,10,.43],
    [6,11,.43],[5,13,.43],[6,15,.59],[6,20,.59]]) {
    const count = starts.length;
    sound.land(5, tier, gain);
    assert.equal(starts.length, count + (expected ? 2 : 1));
    assert.equal(starts[count].buffer.duration, .18);
    if (expected) {
      assert.equal(starts.at(-1).loop, false);
      assert.equal(starts.at(-1).buffer.duration, expected);
      assert.ok(starts.at(-1).buffer.getChannelData(0).some(x => Math.abs(x) > .1));
    }
  }
});

test('Freeze hits climb towards a single full payoff and stop on mute', () => {
  const {win, control, starts} = browser();
  const sound = createStorySound(win);
  const mute = control(sound);
  sound.special('freeze');
  let speed = 0;
  for (let i = 0; i < 6; i++) {
    const previous = starts.at(-1);
    sound.land(i, 6, 15, true);
    assert.ok(previous.stopped);
    const hit = starts.at(-1);
    if (i < 5) {
      assert.ok(hit.playbackRate.value > speed);
      speed = hit.playbackRate.value;
      assert.equal(hit.buffer.duration, .26);
    } else assert.equal(hit.buffer.duration, .59);
  }
  mute.onclick();
  assert.ok(starts.every(s => s.stopped));
});

test('Every prize effect has a low impact, headroom and a smooth release', () => {
  const {win} = browser();
  const ctx = new win.AudioContext();
  for (const kind of ['gold', 'rainbow', 'freeze', 'rush', 'redHit', 'goldHit', 'rainbowHit', 'freezeStep']) {
    const buffer = prizeSound(ctx, kind);
    const samples = buffer.getChannelData(0);
    // 2msの移動平均で高域を抑えても、打撃音の低域が残ること。
    const width = Math.round(.002 * samples.length / buffer.duration);
    let sum = 0, bass = 0, total = 0;
    for (let i = 0; i < samples.length; i++) {
      sum += samples[i] - (i >= width ? samples[i - width] : 0);
      bass += (sum / width) ** 2;
      total += samples[i] ** 2;
    }
    assert.ok(bass > .16 * total, kind);
    assert.ok(samples.every(v => Math.abs(v) <= .36), kind);
    assert.ok(Math.abs(samples.at(-1)) < .001, kind);
  }
});
