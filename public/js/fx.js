// 紙吹雪、光の花、波紋を1枚のキャンバスに重ねる。時間は秒、距離はCSSピクセル。
export const GOLDS = ['#fff9d4', '#ffd452', '#f6a82e', '#fff3ab'];
export const RAINBOW = ['#ff7398', '#ffad38', '#fff16b', '#6ff0ac', '#77caff', '#c39aff'];
const turn = 2 * Math.PI;
const randomColor = palette => palette[Math.floor(Math.random() * palette.length)];

export function createFx(canvas) {
  const ctx = canvas.getContext('2d');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let width = 1, height = 1;
  let frame = null;
  const layers = new Set();

  function resize() {
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(canvas.clientWidth, 1);
    height = Math.max(canvas.clientHeight, 1);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
  }
  function clear() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    layers.clear();
    ctx.clearRect(0, 0, width, height);
  }
  function draw(now) {
    ctx.clearRect(0, 0, width, height);
    for (const layer of layers) {
      const age = Math.max(0, (now - layer.start) / 1000);
      if (age >= layer.duration) {
        layers.delete(layer);
        continue;
      }
      ctx.save();
      const progress = age / layer.duration;
      ctx.globalAlpha = Math.min(1, 3 * (1 - progress));
      layer.paint(age, progress);
      ctx.restore();
    }
    frame = layers.size ? requestAnimationFrame(draw) : null;
  }
  function animate(duration, paint) {
    layers.add({start: performance.now(), duration, paint});
    if (frame === null) frame = requestAnimationFrame(draw);
  }

  function burst(x, y, {n = 20, colors = GOLDS, speed = 280, life = 0.7, size = 3, gravity = 360} = {}) {
    if (motion.matches) return;
    const rays = Array.from({length: n}, (_, i) => {
      const angle = turn * (i + Math.random()) / n;
      const velocity = speed * (0.25 + 0.75 * Math.random());
      return {x: Math.cos(angle) * velocity, y: Math.sin(angle) * velocity, ink: randomColor(colors)};
    });
    animate(life, (t, u) => {
      const drift = (1 - Math.exp(-2.6 * t)) / 2.6;
      const radius = size * (1 - u);
      ctx.translate(x, y + gravity * t * t / 2);
      for (const ray of rays) {
        ctx.fillStyle = ray.ink;
        ctx.beginPath();
        ctx.arc(ray.x * drift, ray.y * drift, radius, 0, turn);
        ctx.fill();
      }
    });
  }
  function ring(x, y, tint, radius, thickness) {
    if (motion.matches) return;
    animate(0.46, (_, u) => {
      ctx.strokeStyle = tint;
      ctx.lineWidth = thickness * (1 - u);
      ctx.beginPath();
      ctx.arc(x, y, radius * (1 - (1 - u) ** 3), 0, turn);
      ctx.stroke();
    });
  }
  function rain(colors = RAINBOW, count = 50) {
    if (motion.matches) return;
    resize();
    const pieces = Array.from({length: count}, () => ({
      lane: Math.random(), phase: turn * Math.random(), delay: Math.random() * 0.5,
      ink: randomColor(colors), drift: 12 + 22 * Math.random(), spin: 5 + 7 * Math.random()
    }));
    animate(2.5, t => {
      for (const piece of pieces) {
        const dt = t - piece.delay;
        if (dt < 0) continue;
        const angle = piece.phase + piece.spin * dt;
        const x = width * piece.lane + piece.drift * Math.sin(angle / 3);
        const y = -10 + (height + 20) * (0.34 * dt + 0.1 * dt * dt);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.fillStyle = piece.ink;
        const w = 2.8 * Math.cos(angle * 0.8);
        ctx.fillRect(-w, -5, 2 * w, 10);
        ctx.restore();
      }
    });
  }
  resize();
  if (typeof ResizeObserver === 'function') new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize', resize);
  return {burst, ring, rain, clear, resize};
}
