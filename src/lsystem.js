// L-System engine and 2D turtle renderer

export function expandLSystem(axiom, rules, iterations) {
  let str = axiom;
  for (let i = 0; i < iterations; i++) {
    let next = '';
    for (const ch of str) {
      next += rules[ch] || ch;
      if (next.length > 50000) return next;
    }
    str = next;
  }
  return str;
}

// Turtle graphics → array of line segments [{x1,y1,x2,y2,depth}]
// depth tracks bracket nesting for varying line thickness
export function turtleInterpret(str, angle, segLen, startAngle = -90) {
  const segments = [];
  let x = 0, y = 0;
  let dir = startAngle * Math.PI / 180;
  const stack = [];
  const rad = angle * Math.PI / 180;
  let depth = 0;

  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    switch (ch) {
      case 'F': case 'A': case 'B': case 'G': {
        const nx = x + Math.cos(dir) * segLen;
        const ny = y + Math.sin(dir) * segLen;
        segments.push({ x1: x, y1: y, x2: nx, y2: ny, depth });
        x = nx; y = ny;
        break;
      }
      case 'f': {
        x += Math.cos(dir) * segLen;
        y += Math.sin(dir) * segLen;
        break;
      }
      case '+': dir -= rad; break;
      case '-': dir += rad; break;
      case '[': stack.push({ x, y, dir, depth }); depth++; break;
      case ']':
        if (stack.length) {
          const s = stack.pop();
          x = s.x; y = s.y; dir = s.dir; depth = s.depth;
        }
        break;
    }
  }
  return segments;
}

// Compute bounding box for segments
function getBounds(segments, padding = 10, w, h) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const s of segments) {
    minX = Math.min(minX, s.x1, s.x2);
    maxX = Math.max(maxX, s.x1, s.x2);
    minY = Math.min(minY, s.y1, s.y2);
    maxY = Math.max(maxY, s.y1, s.y2);
  }
  const bw = maxX - minX || 1;
  const bh = maxY - minY || 1;
  const scale = Math.min((w - padding * 2) / bw, (h - padding * 2) / bh);
  const ox = (w - bw * scale) / 2 - minX * scale;
  const oy = (h - bh * scale) / 2 - minY * scale;
  return { scale, ox, oy, minX, maxX, minY, maxY };
}

// Render segments with natural tree colors and varying thickness
export function renderToCanvas(ctx, w, h, segments, color = '#4ecdc4', lineWidth = 1.5, padding = 10, natural = false) {
  ctx.clearRect(0, 0, w, h);
  if (segments.length === 0) return;

  const { scale, ox, oy } = getBounds(segments, padding, w, h);
  const maxDepth = segments.reduce((m, s) => Math.max(m, s.depth), 0) || 1;

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (natural) {
    // Draw with varying thickness and color
    for (const s of segments) {
      const t = s.depth / maxDepth; // 0=trunk, 1=tips
      const thickness = Math.max(0.5, lineWidth * (1 - t * 0.75));
      // Brown trunk → green tips
      const r = Math.round(101 + (34 - 101) * t);
      const g = Math.round(67 + (139 - 67) * t);
      const b = Math.round(33 + (34 - 33) * t);
      ctx.strokeStyle = `rgb(${r},${g},${b})`;
      ctx.lineWidth = thickness;
      ctx.beginPath();
      ctx.moveTo(s.x1 * scale + ox, s.y1 * scale + oy);
      ctx.lineTo(s.x2 * scale + ox, s.y2 * scale + oy);
      ctx.stroke();
    }
  } else {
    // Flat color, varying thickness
    for (const s of segments) {
      const t = s.depth / maxDepth;
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(0.5, lineWidth * (1 - t * 0.65));
      ctx.beginPath();
      ctx.moveTo(s.x1 * scale + ox, s.y1 * scale + oy);
      ctx.lineTo(s.x2 * scale + ox, s.y2 * scale + oy);
      ctx.stroke();
    }
  }
}

// Render to offscreen and return ImageData
export function renderToImageData(segments, size) {
  const canvas = new OffscreenCanvas(size, size);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, size, size);
  renderToCanvas(ctx, size, size, segments, '#fff', 3, 8);
  return ctx.getImageData(0, 0, size, size);
}

// Binary mask
export function renderToMask(segments, size) {
  const imgData = renderToImageData(segments, size);
  const mask = new Uint8Array(size * size);
  for (let i = 0; i < mask.length; i++) {
    mask[i] = imgData.data[i * 4] > 128 ? 1 : 0;
  }
  return mask;
}
