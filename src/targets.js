// Preset target shapes

export function drawOak(ctx, size) {
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  const cx = size / 2;
  // Trunk
  ctx.beginPath();
  ctx.moveTo(cx, size * 0.95);
  ctx.lineTo(cx, size * 0.55);
  ctx.stroke();
  // Main branches
  ctx.lineWidth = 2;
  const branches = [
    [cx, 0.55, cx - size*0.25, 0.35, cx - size*0.15, 0.45],
    [cx, 0.55, cx + size*0.2, 0.32, cx + size*0.12, 0.43],
    [cx, 0.5, cx - size*0.1, 0.25, cx - size*0.18, 0.3],
    [cx, 0.5, cx + size*0.15, 0.22, cx + size*0.08, 0.35],
    [cx, 0.45, cx, 0.15, cx - size*0.05, 0.28],
  ];
  branches.forEach(([sx, sy, ex, ey, cpx, cpy]) => {
    ctx.beginPath();
    ctx.moveTo(sx, size * sy);
    ctx.quadraticCurveTo(cpx, size * cpy, ex, size * ey);
    ctx.stroke();
  });
  // Sub-branches
  ctx.lineWidth = 1.2;
  branches.forEach(([sx, sy, ex, ey]) => {
    for (let i = 0; i < 2; i++) {
      const t = 0.5 + i * 0.3;
      const mx = sx + (ex - sx) * t;
      const my = size * sy + (size * ey - size * sy) * t;
      const angle = (Math.random() - 0.5) * 1.5;
      ctx.beginPath();
      ctx.moveTo(mx, my);
      ctx.lineTo(mx + Math.cos(angle) * size * 0.08, my - size * 0.06);
      ctx.stroke();
    }
  });
}

export function drawPine(ctx, size) {
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  const cx = size / 2;
  // Trunk
  ctx.beginPath();
  ctx.moveTo(cx, size * 0.95);
  ctx.lineTo(cx, size * 0.15);
  ctx.stroke();
  // Branches — angled pairs going up
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 7; i++) {
    const y = size * (0.8 - i * 0.09);
    const spread = size * (0.25 - i * 0.025);
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx, y);
      ctx.lineTo(cx + side * spread, y + size * 0.04);
      ctx.stroke();
    }
  }
}

export function drawWillow(ctx, size) {
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  const cx = size / 2;
  ctx.beginPath();
  ctx.moveTo(cx, size * 0.95);
  ctx.quadraticCurveTo(cx + size * 0.02, size * 0.6, cx, size * 0.35);
  ctx.stroke();
  const branches = 12;
  for (let i = 0; i < branches; i++) {
    const a = (i / branches) * Math.PI;
    const startR = size * 0.08;
    const sx = cx + Math.cos(a) * startR;
    const sy = size * 0.35 + Math.sin(a) * startR * 0.3;
    const spread = size * (0.15 + Math.random() * 0.2);
    const endX = sx + Math.cos(a) * spread;
    const endY = sy + size * (0.25 + Math.random() * 0.15);
    const cpX = (sx + endX) / 2 + Math.cos(a) * size * 0.1;
    const cpY = sy - size * 0.05;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(cpX, cpY, endX, endY);
    ctx.stroke();
    for (let j = 0; j < 3; j++) {
      const t = 0.3 + j * 0.25;
      const mx = sx*(1-t)*(1-t) + 2*cpX*t*(1-t) + endX*t*t;
      const my = sy*(1-t)*(1-t) + 2*cpY*t*(1-t) + endY*t*t;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(mx, my);
      ctx.lineTo(mx + (Math.random()-0.5)*size*0.05, my + size*(0.08+Math.random()*0.08));
      ctx.stroke();
    }
  }
}

export function drawFern(ctx, size) {
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  const cx = size / 2;
  ctx.beginPath();
  ctx.moveTo(cx, size * 0.95);
  ctx.lineTo(cx, size * 0.08);
  ctx.stroke();
  const numFronds = 10;
  for (let i = 0; i < numFronds; i++) {
    const t = 0.15 + (i / numFronds) * 0.7;
    const y = size * (0.95 - t * 0.87);
    const maxW = size * 0.3 * (1 - t * 0.6);
    for (const side of [-1, 1]) {
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx, y);
      ctx.quadraticCurveTo(cx + side * maxW * 0.5, y - size * 0.02, cx + side * maxW, y + size * 0.06);
      ctx.stroke();
    }
  }
}

export function drawBonsai(ctx, size) {
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = '#fff';
  ctx.lineCap = 'round';
  const cx = size / 2;
  // Pot
  ctx.lineWidth = 2;
  ctx.strokeRect(cx - size * 0.18, size * 0.88, size * 0.36, size * 0.07);
  // Curved trunk
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, size * 0.88);
  ctx.bezierCurveTo(cx - size * 0.15, size * 0.65, cx + size * 0.1, size * 0.5, cx - size * 0.05, size * 0.35);
  ctx.stroke();
  // Branches
  ctx.lineWidth = 1.8;
  const branchPoints = [
    [cx - size*0.08, 0.55, -1], [cx + size*0.05, 0.48, 1],
    [cx - size*0.04, 0.38, -1], [cx - size*0.06, 0.35, 1],
  ];
  branchPoints.forEach(([bx, by, dir]) => {
    ctx.beginPath();
    ctx.moveTo(bx, size * by);
    ctx.quadraticCurveTo(bx + dir * size * 0.12, size * by - size * 0.06, bx + dir * size * 0.2, size * by - size * 0.02);
    ctx.stroke();
    // Twigs
    ctx.lineWidth = 1;
    const ex = bx + dir * size * 0.2;
    const ey = size * by - size * 0.02;
    for (let i = 0; i < 2; i++) {
      ctx.beginPath();
      ctx.moveTo(ex - dir * size * 0.05 * i, ey);
      ctx.lineTo(ex - dir * size * 0.05 * i + dir * size * 0.04, ey - size * 0.06);
      ctx.stroke();
    }
    ctx.lineWidth = 1.8;
  });
}

export const PRESETS = {
  oak: { name: 'Oak', draw: drawOak },
  pine: { name: 'Pine', draw: drawPine },
  willow: { name: 'Willow', draw: drawWillow },
  fern: { name: 'Fern', draw: drawFern },
  bonsai: { name: 'Bonsai', draw: drawBonsai },
};

export function getTargetMask(presetKey, size) {
  const canvas = new OffscreenCanvas(size, size);
  const ctx = canvas.getContext('2d');
  PRESETS[presetKey].draw(ctx, size);
  const imgData = ctx.getImageData(0, 0, size, size);
  const mask = new Uint8Array(size * size);
  for (let i = 0; i < mask.length; i++) {
    mask[i] = imgData.data[i * 4] > 128 ? 1 : 0;
  }
  return mask;
}

export function maskFromImageData(imgData, size) {
  const mask = new Uint8Array(size * size);
  for (let i = 0; i < mask.length; i++) {
    // Grayscale threshold
    const r = imgData.data[i * 4];
    const g = imgData.data[i * 4 + 1];
    const b = imgData.data[i * 4 + 2];
    mask[i] = (r + g + b) / 3 > 128 ? 1 : 0;
  }
  return mask;
}
