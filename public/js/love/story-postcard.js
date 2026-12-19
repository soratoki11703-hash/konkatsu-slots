const wine = '#9c3e52', gold = '#bd9762', ink = '#3e3430';
const mincho = '"Hiragino Mincho ProN", "Yu Mincho", YuMincho, "Noto Serif JP", serif';

// 字数ではなく描画幅で折り返す。短い最終行を避けつつ、句読点を優先する。
function wrap(ctx, text, width) {
  const chars = Array.from(text);
  const lines = [];
  while (chars.length) {
    const remaining = ctx.measureText(chars.join('')).width;
    if (remaining <= width) {
      lines.push(chars.join(''));
      break;
    }
    const target = remaining / Math.ceil(remaining / width);
    let cut = 1, best = Infinity;
    for (let i = 1; i < chars.length; i++) {
      const size = ctx.measureText(chars.slice(0, i).join('')).width;
      if (size > width) break;
      const last = chars[i - 1], next = chars[i];
      if ('（「『【'.includes(last) || '、。！？）」』】ーっゃゅょ'.includes(next)) continue;
      if (/\d/.test(last) && /[\d歳年]/.test(next)) continue;
      const cost = Math.abs(size - target) - ('。！？」'.includes(last) ? 88 : last === '、' ? 50 : 0);
      if (cost < best) { cut = i; best = cost; }
    }
    lines.push(chars.splice(0, cut).join(''));
  }
  return lines;
}

export function paintPostcard(canvas, image, s, score, pre) {
  canvas.width = 1080;
  canvas.height = 1630;
  const c = canvas.getContext('2d');
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.imageSmoothingQuality = 'high';

  function label(text, y, size, weight, color, width = 874) {
    c.font = `${weight} ${size}px ${mincho}`;
    c.fillStyle = color;
    c.fillText(text, 540, y, width);
  }
  function rule(y, gap, extent) {
    c.fillStyle = gold;
    c.fillRect(540 - extent, y, extent - gap, 1.5);
    c.fillRect(540 + gap, y, extent - gap, 1.5);
  }

  c.fillStyle = '#fcf8f1';
  c.fillRect(0, 0, 1080, 1630);
  c.fillStyle = '#fffefc';
  c.fillRect(30, 30, 1020, 1570);
  c.strokeStyle = gold;
  c.lineWidth = 2;
  c.strokeRect(30, 30, 1020, 1570);
  rule(97, 276, 431);
  label(`${s.config.title}　✦　${s.age}歳の結末`, 97, 31, 600, wine, 510);

  // 結末の正方形の絵をトリミングせず、両側に細い金の枝を添える。
  c.drawImage(image, 265, 157, 550, 550);
  c.strokeRect(255, 147, 570, 570);
  for (const side of [-1, 1]) {
    c.save();
    c.translate(540, 432);
    c.scale(side, 1);
    c.strokeStyle = gold;
    c.globalAlpha = 0.64;
    c.beginPath();
    c.moveTo(352, 157);
    c.quadraticCurveTo(416, 0, 352, -157);
    c.stroke();
    for (let i = -3; i <= 3; i++) {
      const t = i / 4;
      c.save();
      c.translate(384 - 32 * t * t, t * 157);
      c.rotate(-0.39 * t);
      for (const sign of [-1, 1]) {
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(23 * sign, -5, 29 * sign, -28);
        c.quadraticCurveTo(7 * sign, -23, 0, 0);
        c.stroke();
      }
      c.restore();
    }
    c.restore();
  }

  label(s.end.title, 797, 68, 700, wine);
  label(`${s.player}　/　${s.end.rel}　/　スコア ${score}`, 876, 31, 500, ink);
  rule(935, 23, 347);
  label('✦', 935, 24, 500, gold);

  const paragraphs = [pre, s.end.body, s.end.closing].map((text, i) => {
    const size = i === 1 ? 39 : 34, weight = i === 1 ? 600 : 500;
    c.font = `${weight} ${size}px ${mincho}`;
    return { lines: wrap(c, text, 870), size, weight, step: i === 1 ? 64 : 56 };
  });
  const gap = 22;
  const height = paragraphs.reduce((sum, p) => sum + p.lines.length * p.step, 2 * gap);
  const scale = Math.min(1, 514 / height);
  let y = 1213 - height * scale / 2;
  for (const p of paragraphs) {
    for (const line of p.lines) {
      label(line, y + p.step * scale / 2, p.size * scale, p.weight, ink);
      y += p.step * scale;
    }
    y += gap * scale;
  }
  rule(1530, 270, 431);
  label(`✦　${s.config.kicker}　✦`, 1530, 25, 500, '#896538', 485);
}
