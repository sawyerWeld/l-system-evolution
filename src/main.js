import { expandLSystem, turtleInterpret, renderToCanvas, renderToMask } from './lsystem.js';
import { PRESETS, getTargetMask, maskFromImageData } from './targets.js';
import { randomGenome, renderGenome, fitness, evolve, computeDiversity } from './ga.js';

// --- Config ---
const MASK_SIZE = 64;
const DISPLAY_GRID = 16;
const DEFAULT_POP_SIZE = 64;

// --- State ---
let state = {
  running: false,
  generation: 0,
  population: [],
  fitnesses: [],
  bestFitness: 0,
  bestGenome: null,
  fitnessHistory: [],
  targetMask: null,
  targetPreset: 'oak',
  selectedIdx: 0,
  popSize: DEFAULT_POP_SIZE,
  mutationRate: 0.3,
  crossoverRate: 0.7,
  elitism: 2,
  speed: 1,
  diversity: 0,
  showOverlay: true,
};

// --- DOM ---
const app = document.getElementById('app');
app.innerHTML = `
<header>
  <h1>Evolutionary <span>L-System</span> Fitting</h1>
  <p class="subtitle">A genetic algorithm evolves L-system rewrite rules to match target tree silhouettes</p>
</header>

<details class="edu-blurb">
  <summary>How does this work?</summary>
  <p>
    A <strong>genetic algorithm</strong> maintains a population of candidate L-system trees.
    Each generation, the fittest individuals (those whose rendered shape best matches the target)
    are selected to reproduce. <strong>Crossover</strong> combines genes from two parents —
    swapping rules, angles, or splicing rule strings. <strong>Mutation</strong> randomly tweaks
    rules (inserting, deleting, or changing symbols). Over many generations, the population
    converges toward trees that match the target shape.
  </p>
  <p style="margin-top:8px">
    <strong>L-systems</strong> are string-rewriting grammars. An axiom like <code>F</code> is expanded
    using rules (e.g., <code>F → F[+F]F[-F]F</code>) for several iterations, then interpreted as
    turtle graphics: <code>F</code> = draw forward, <code>+</code>/<code>-</code> = turn,
    <code>[</code>/<code>]</code> = save/restore position (branching).
  </p>
  <h4 style="margin-top:12px;margin-bottom:6px;color:#c8e6ff">Fitness</h4>
  <p style="font-size:0.8rem;color:#a1a1aa">
    Each candidate tree is rendered to a small binary mask (64×64 pixels), then compared to the target shape using
    <strong style="color:#c8e6ff">IoU</strong> (Intersection over Union) — how much the two silhouettes overlap.
    A <strong style="color:#c8e6ff">size penalty</strong> discourages trees that are too big or small.
    Final fitness = <code>IoU × 0.7 + size_similarity × 0.3</code>.
  </p>
  <h4 style="margin-top:12px;margin-bottom:6px;color:#c8e6ff">GA Parameters</h4>
  <dl class="param-list">
    <dt>Population</dt><dd>Number of candidate trees per generation. Larger = more diversity, slower.</dd>
    <dt>Mutation rate</dt><dd>Probability of tweaking each gene (rules, angle, etc). Higher = more exploration, less stability.</dd>
    <dt>Crossover rate</dt><dd>How often two parents combine genes vs cloning a single parent.</dd>
    <dt>Elitism</dt><dd>Number of top individuals copied unchanged to the next generation. Prevents losing the best solution.</dd>
    <dt>Speed</dt><dd>Generations computed per animation frame. Crank it up to evolve faster.</dd>
  </dl>
  <h4 style="margin-top:12px;margin-bottom:6px;color:#c8e6ff">L-System Genome</h4>
  <dl class="param-list">
    <dt>Axiom</dt><dd>The starting string before rules are applied.</dd>
    <dt>Rules (F, A, B)</dt><dd>Rewrite rules — each letter expands into a sequence of drawing commands per iteration.</dd>
    <dt>Angle</dt><dd>Turn angle in degrees for <code>+</code> and <code>-</code> symbols.</dd>
    <dt>Iterations</dt><dd>How many times rules are applied. More = more complex trees, but slower.</dd>
    <dt>Segment length</dt><dd>How far the turtle moves for each <code>F</code>.</dd>
  </dl>
  <p style="margin-top:10px;font-size:0.85rem;color:#71717a">
    Want to build your own L-systems? Try the <a href="https://sawyerwelden.com/L-System-Lab/" target="_blank" style="color:#64b5f6">L-System Lab →</a>
  </p>
</details>

<button class="sidebar-toggle" id="sidebar-toggle">☰</button>

<div class="layout">
  <div class="panel controls" id="controls-panel">
    <h2>Target Shape</h2>
    <label>Preset</label>
    <select id="preset-select">
      ${Object.entries(PRESETS).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join('')}
      <option value="custom">✏️ Draw Custom</option>
    </select>

    <h2 style="margin-top:16px">Parameters</h2>
    <label>Population <span class="range-val" id="pop-val">${DEFAULT_POP_SIZE}</span></label>
    <input type="range" id="pop-size" min="16" max="128" step="8" value="${DEFAULT_POP_SIZE}">

    <label>Mutation Rate <span class="range-val" id="mut-val">0.30</span></label>
    <input type="range" id="mut-rate" min="0.05" max="0.8" step="0.05" value="0.3">

    <label>Crossover Rate <span class="range-val" id="cross-val">0.70</span></label>
    <input type="range" id="cross-rate" min="0.1" max="1" step="0.05" value="0.7">

    <label>Elitism <span class="range-val" id="elite-val">2</span></label>
    <input type="range" id="elitism" min="1" max="10" step="1" value="2">

    <label>Speed <span class="range-val" id="speed-val">1</span></label>
    <input type="range" id="speed" min="1" max="20" step="1" value="1">

    <div class="btn-row" style="margin-top:12px">
      <button class="btn btn-primary" id="btn-start">▶ Start</button>
      <button class="btn btn-danger" id="btn-stop" disabled>⏹ Stop</button>
    </div>
    <button class="btn btn-secondary" id="btn-reset">↻ Reset</button>

    <h2 style="margin-top:16px">Display</h2>
    <label>
      <input type="checkbox" id="chk-overlay" checked style="margin-right:4px">
      Show target overlay on best
    </label>
  </div>

  <div class="main-area">
    <div class="hero-row">
      <div class="hero-card target-card">
        <span class="card-label">Target</span>
        <canvas id="target-canvas" width="300" height="300"></canvas>
      </div>
      <div class="hero-card best-card">
        <span class="card-label">Best Individual</span>
        <canvas id="best-canvas" width="300" height="300"></canvas>
        <span class="fitness-overlay" id="best-fitness-overlay">0.000</span>
      </div>
    </div>

    <div class="stats-strip">
      <div class="stat-card">
        <div class="stat-val" id="stat-gen">0</div>
        <div class="stat-label">Generation</div>
      </div>
      <div class="stat-card">
        <div class="stat-val" id="stat-avg">0.000</div>
        <div class="stat-label">Avg Fitness</div>
      </div>
      <div class="stat-card">
        <div class="stat-val" id="stat-pop">${DEFAULT_POP_SIZE}</div>
        <div class="stat-label">Population</div>
      </div>
      <div class="stat-card">
        <div class="stat-val" id="stat-diversity">0.00</div>
        <div class="stat-label">Diversity</div>
      </div>
    </div>

    <div class="pop-section-label">Population — Top 16</div>
    <div class="population-grid" id="pop-grid"></div>
  </div>

  <div class="panel details-panel">
    <h2>Fitness Over Time</h2>
    <canvas class="fitness-graph" id="fitness-graph" width="260" height="140"></canvas>

    <h2>Selected Individual</h2>
    <div class="genome-display" id="genome-display">
      <div class="field"><span class="field-label">Click an individual to inspect</span></div>
    </div>
    <button class="btn btn-secondary btn-small" id="btn-share">📋 Copy Genome</button>

    <h2 style="margin-top:14px">L-System Symbols</h2>
    <div class="symbol-legend">
      <span class="symbol-chip" title="Move forward and draw a line"><code>F</code> forward</span>
      <span class="symbol-chip" title="Alias for forward (draw)"><code>A</code> draw</span>
      <span class="symbol-chip" title="Alias for forward (draw)"><code>B</code> draw</span>
      <span class="symbol-chip" title="Turn right by angle"><code>+</code> turn right</span>
      <span class="symbol-chip" title="Turn left by angle"><code>-</code> turn left</span>
      <span class="symbol-chip" title="Save position (start branch)"><code>[</code> push</span>
      <span class="symbol-chip" title="Restore position (end branch)"><code>]</code> pop</span>
    </div>
  </div>
</div>

<div class="draw-overlay hidden" id="draw-overlay">
  <h3>Draw Your Target Shape</h3>
  <p>Draw a tree silhouette — white on black</p>
  <canvas id="draw-canvas" width="400" height="400"></canvas>
  <div class="brush-controls">
    <span>Brush: </span>
    <input type="range" id="brush-size" min="3" max="30" value="12">
    <span id="brush-val">12px</span>
  </div>
  <div class="import-row">
    <label for="file-import">📁 Import Image</label>
    <input type="file" id="file-import" accept="image/*" style="display:none">
  </div>
  <div class="btn-row" style="width:400px">
    <button class="btn btn-secondary" id="draw-clear">Clear</button>
    <button class="btn btn-primary" id="draw-done">Use This Shape</button>
    <button class="btn btn-secondary" id="draw-cancel">Cancel</button>
  </div>
</div>

<div class="attribution">
  Made by <a href="https://sawyerwelden.com" target="_blank">Sawyer Welden</a>
</div>
`;

// --- Elements ---
const $ = (id) => document.getElementById(id);
const $presetSelect = $('preset-select');
const $btnStart = $('btn-start');
const $btnStop = $('btn-stop');
const $btnReset = $('btn-reset');
const $targetCanvas = $('target-canvas');
const $bestCanvas = $('best-canvas');
const $popGrid = $('pop-grid');
const $fitnessGraph = $('fitness-graph');
const $genomeDisplay = $('genome-display');
const $drawOverlay = $('draw-overlay');
const $drawCanvas = $('draw-canvas');
const $controlsPanel = $('controls-panel');
const $sidebarToggle = $('sidebar-toggle');

// Sidebar toggle for mobile
let backdrop = null;
$sidebarToggle.onclick = () => {
  const open = $controlsPanel.classList.toggle('open');
  if (open) {
    backdrop = document.createElement('div');
    backdrop.className = 'sidebar-backdrop';
    backdrop.onclick = () => {
      $controlsPanel.classList.remove('open');
      backdrop.remove();
      backdrop = null;
    };
    document.body.appendChild(backdrop);
  } else if (backdrop) {
    backdrop.remove();
    backdrop = null;
  }
};

// Sliders
function bindSlider(id, valId, stateKey, parser = parseFloat) {
  const el = $(id), val = $(valId);
  el.addEventListener('input', () => {
    state[stateKey] = parser(el.value);
    val.textContent = el.value;
  });
}
bindSlider('pop-size', 'pop-val', 'popSize', parseInt);
bindSlider('mut-rate', 'mut-val', 'mutationRate');
bindSlider('cross-rate', 'cross-val', 'crossoverRate');
bindSlider('elitism', 'elite-val', 'elitism', parseInt);
bindSlider('speed', 'speed-val', 'speed', parseInt);

$('chk-overlay').onchange = (e) => { state.showOverlay = e.target.checked; };

// --- Target ---
function drawTargetOnCanvas() {
  const ctx = $targetCanvas.getContext('2d');
  ctx.fillStyle = '#111118';
  ctx.fillRect(0, 0, 300, 300);
  if (state.targetPreset === 'custom' && state.customTargetImageData) {
    ctx.putImageData(state.customTargetImageData, 0, 0);
  } else if (PRESETS[state.targetPreset]) {
    // Draw on temp canvas then scale
    const tmp = new OffscreenCanvas(300, 300);
    const tc = tmp.getContext('2d');
    PRESETS[state.targetPreset].draw(tc, 300);
    ctx.drawImage(tmp, 0, 0);
  }
}

function updateTargetMask() {
  if (state.targetPreset === 'custom' && state.customMask) {
    state.targetMask = state.customMask;
  } else if (PRESETS[state.targetPreset]) {
    state.targetMask = getTargetMask(state.targetPreset, MASK_SIZE);
  }
  drawTargetOnCanvas();
}

$presetSelect.addEventListener('change', () => {
  state.targetPreset = $presetSelect.value;
  if (state.targetPreset === 'custom') {
    $drawOverlay.classList.remove('hidden');
    initDrawCanvas();
  } else {
    updateTargetMask();
  }
});

// --- Drawing Canvas ---
let drawInited = false;
function initDrawCanvas() {
  if (drawInited) return;
  drawInited = true;

  const ctx = $drawCanvas.getContext('2d');
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, 400, 400);

  let drawing = false;
  let brushSize = 12;
  let lastX = null, lastY = null;

  $('brush-size').addEventListener('input', (e) => {
    brushSize = parseInt(e.target.value);
    $('brush-val').textContent = brushSize + 'px';
  });

  function getPos(e) {
    const rect = $drawCanvas.getBoundingClientRect();
    const touch = e.touches ? e.touches[0] : e;
    return {
      x: (touch.clientX - rect.left) * (400 / rect.width),
      y: (touch.clientY - rect.top) * (400 / rect.height),
    };
  }

  function drawStroke(x, y) {
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = brushSize * 2;
    ctx.lineCap = 'round';

    if (lastX !== null) {
      ctx.beginPath();
      ctx.moveTo(lastX, lastY);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(x, y, brushSize, 0, Math.PI * 2);
    ctx.fill();
    lastX = x; lastY = y;
  }

  function onDown(e) {
    e.preventDefault();
    drawing = true;
    const p = getPos(e);
    lastX = p.x; lastY = p.y;
    drawStroke(p.x, p.y);
  }

  function onMove(e) {
    e.preventDefault();
    if (!drawing) return;
    const p = getPos(e);
    drawStroke(p.x, p.y);
  }

  function onUp() { drawing = false; lastX = null; lastY = null; }

  $drawCanvas.addEventListener('mousedown', onDown);
  $drawCanvas.addEventListener('mousemove', onMove);
  $drawCanvas.addEventListener('mouseup', onUp);
  $drawCanvas.addEventListener('mouseleave', onUp);
  $drawCanvas.addEventListener('touchstart', onDown, { passive: false });
  $drawCanvas.addEventListener('touchmove', onMove, { passive: false });
  $drawCanvas.addEventListener('touchend', onUp);

  $('draw-clear').onclick = () => {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, 400, 400);
  };

  // Import image
  $('file-import').onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const img = new Image();
    img.onload = () => {
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, 400, 400);
      // Fit image
      const scale = Math.min(400 / img.width, 400 / img.height);
      const w = img.width * scale, h = img.height * scale;
      ctx.drawImage(img, (400 - w) / 2, (400 - h) / 2, w, h);
      // Auto-threshold to B&W
      const imgData = ctx.getImageData(0, 0, 400, 400);
      for (let i = 0; i < imgData.data.length; i += 4) {
        const gray = (imgData.data[i] + imgData.data[i+1] + imgData.data[i+2]) / 3;
        const v = gray > 128 ? 255 : 0;
        imgData.data[i] = imgData.data[i+1] = imgData.data[i+2] = v;
        imgData.data[i+3] = 255;
      }
      ctx.putImageData(imgData, 0, 0);
    };
    img.src = URL.createObjectURL(file);
  };

  $('draw-done').onclick = () => {
    const small = new OffscreenCanvas(MASK_SIZE, MASK_SIZE);
    const sctx = small.getContext('2d');
    sctx.drawImage($drawCanvas, 0, 0, MASK_SIZE, MASK_SIZE);
    const imgData = sctx.getImageData(0, 0, MASK_SIZE, MASK_SIZE);
    state.customMask = new Uint8Array(MASK_SIZE * MASK_SIZE);
    for (let i = 0; i < state.customMask.length; i++) {
      state.customMask[i] = imgData.data[i * 4] > 128 ? 1 : 0;
    }
    // Display version
    const tmp = new OffscreenCanvas(300, 300);
    const tc = tmp.getContext('2d');
    tc.drawImage($drawCanvas, 0, 0, 300, 300);
    state.customTargetImageData = tc.getImageData(0, 0, 300, 300);
    state.targetMask = state.customMask;
    $drawOverlay.classList.add('hidden');
    drawTargetOnCanvas();
  };

  $('draw-cancel').onclick = () => {
    $drawOverlay.classList.add('hidden');
    if (!state.customMask) {
      $presetSelect.value = 'oak';
      state.targetPreset = 'oak';
      updateTargetMask();
    }
  };
}

// --- Share genome ---
$('btn-share').onclick = () => {
  if (!state.bestGenome) return;
  const g = state.bestGenome;
  const text = [
    `Axiom: ${g.axiom}`,
    `Rule F → ${g.ruleF}`,
    `Rule A → ${g.ruleA || '—'}`,
    g.ruleB ? `Rule B → ${g.ruleB}` : null,
    `Angle: ${g.angle.toFixed(1)}° (start: ${(g.startAngle || -90).toFixed(0)}°)`,
    `Iterations: ${g.iterations}`,
    `Segment: ${g.segLen.toFixed(1)}`,
    `Fitness: ${state.bestFitness.toFixed(4)}`,
    `Generation: ${state.generation}`,
  ].filter(Boolean).join('\n');
  navigator.clipboard.writeText(text).then(() => {
    const btn = $('btn-share');
    btn.textContent = '✓ Copied!';
    setTimeout(() => btn.textContent = '📋 Copy Genome', 1500);
  });
};

// --- Population Grid ---
function createGridCells() {
  $popGrid.innerHTML = '';
  for (let i = 0; i < DISPLAY_GRID; i++) {
    const div = document.createElement('div');
    div.className = 'individual';
    div.innerHTML = `
      <canvas width="128" height="128"></canvas>
      <span class="rank-badge">#${i + 1}</span>
      <span class="fitness-badge">0.000</span>
    `;
    div.addEventListener('click', () => selectIndividual(i));
    $popGrid.appendChild(div);
  }
}

function selectIndividual(idx) {
  state.selectedIdx = idx;
  const cells = $popGrid.querySelectorAll('.individual');
  cells.forEach((c, i) => c.classList.toggle('selected', i === idx));
  updateGenomeDisplay();
}

function getGenomeSegments(genome) {
  try {
    const rules = { F: genome.ruleF };
    if (genome.ruleA) rules.A = genome.ruleA;
    if (genome.ruleB) rules.B = genome.ruleB;
    const str = expandLSystem(genome.axiom, rules, genome.iterations);
    const segs = turtleInterpret(str, genome.angle, genome.segLen, genome.startAngle);
    if (segs.length > 0 && segs.length < 20000) return segs;
  } catch {}
  return null;
}

function renderIndividualToCell(genome, cell, fit) {
  const canvas = cell.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#18181f';
  ctx.fillRect(0, 0, 128, 128);
  const segs = getGenomeSegments(genome);
  if (segs) {
    renderToCanvas(ctx, 128, 128, segs, '#4ecdc4', 1.5, 6);
  }
  cell.querySelector('.fitness-badge').textContent = fit.toFixed(3);
}

function updateGrid() {
  if (!state.population.length) return;
  const indices = Array.from({ length: state.population.length }, (_, i) => i);
  indices.sort((a, b) => state.fitnesses[b] - state.fitnesses[a]);

  const cells = $popGrid.querySelectorAll('.individual');
  for (let i = 0; i < DISPLAY_GRID && i < indices.length; i++) {
    const idx = indices[i];
    if (cells[i]) {
      renderIndividualToCell(state.population[idx], cells[i], state.fitnesses[idx]);

      // Show origin badge on fresh generations
      const g = state.population[idx];
      const existingBadge = cells[i].querySelector('.origin-badge');
      if (existingBadge) existingBadge.remove();

      if (g._origin && state.generation > 0) {
        const badge = document.createElement('span');
        badge.className = 'origin-badge ' + (g._mutations?.length ? 'mutated' : g._origin);
        badge.textContent = g._mutations?.length ? 'M' : g._origin === 'elite' ? 'E' : 'X';
        badge.title = g._origin === 'elite' ? 'Elite (survived)' :
          g._origin === 'crossover' ? 'Crossover offspring' : 'Clone';
        if (g._mutations?.length) badge.title += ' + Mutated: ' + g._mutations.join(', ');
        cells[i].appendChild(badge);
      }

      // Fade animation
      cells[i].classList.remove('fade-in');
      void cells[i].offsetWidth; // reflow
      cells[i].classList.add('fade-in');
    }
  }

  // Update best display
  const bestIdx = indices[0];
  state.bestGenome = state.population[bestIdx];
  state.bestFitness = state.fitnesses[bestIdx];

  const bestCtx = $bestCanvas.getContext('2d');
  bestCtx.fillStyle = '#111118';
  bestCtx.fillRect(0, 0, 300, 300);

  // Draw target overlay first (semi-transparent)
  if (state.showOverlay && state.targetMask) {
    const imgData = bestCtx.createImageData(300, 300);
    for (let y = 0; y < 300; y++) {
      for (let x = 0; x < 300; x++) {
        const mx = Math.floor(x * MASK_SIZE / 300);
        const my = Math.floor(y * MASK_SIZE / 300);
        const mi = my * MASK_SIZE + mx;
        const pi = (y * 300 + x) * 4;
        if (state.targetMask[mi]) {
          imgData.data[pi] = 255;
          imgData.data[pi + 1] = 107;
          imgData.data[pi + 2] = 157;
          imgData.data[pi + 3] = 30; // very subtle
        }
      }
    }
    bestCtx.putImageData(imgData, 0, 0);
  }

  const segs = getGenomeSegments(state.bestGenome);
  if (segs) {
    renderToCanvas(bestCtx, 300, 300, segs, null, 3, 12, true);
  }

  $('best-fitness-overlay').textContent = state.bestFitness.toFixed(3);
}

// --- Stats ---
function updateStats() {
  $('stat-gen').textContent = state.generation;
  const avg = state.fitnesses.length ? (state.fitnesses.reduce((s, v) => s + v, 0) / state.fitnesses.length) : 0;
  $('stat-avg').textContent = avg.toFixed(3);
  $('stat-pop').textContent = state.popSize;
  $('stat-diversity').textContent = state.diversity.toFixed(2);
}

// --- Fitness Graph ---
function drawFitnessGraph() {
  const ctx = $fitnessGraph.getContext('2d');
  const w = 260, h = 140;
  ctx.fillStyle = '#18181f';
  ctx.fillRect(0, 0, w, h);

  const hist = state.fitnessHistory;
  if (hist.length < 2) return;

  const pad = { left: 32, right: 8, top: 8, bottom: 22 };
  const pw = w - pad.left - pad.right;
  const ph = h - pad.top - pad.bottom;

  // Grid
  ctx.strokeStyle = '#222230';
  ctx.lineWidth = 0.5;
  for (let v = 0; v <= 1; v += 0.25) {
    const y = h - pad.bottom - v * ph;
    ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(w - pad.right, y); ctx.stroke();
  }

  // Y labels
  ctx.fillStyle = '#5a5a70';
  ctx.font = '9px JetBrains Mono, monospace';
  ctx.textAlign = 'right';
  for (let v = 0; v <= 1; v += 0.5) {
    ctx.fillText(v.toFixed(1), pad.left - 4, h - pad.bottom - v * ph + 3);
  }

  // X label
  ctx.textAlign = 'center';
  ctx.fillText('gen ' + hist.length, w / 2, h - 3);

  // Best line
  ctx.strokeStyle = '#4ecdc4';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < hist.length; i++) {
    const x = pad.left + (i / (hist.length - 1)) * pw;
    const y = h - pad.bottom - hist[i].best * ph;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Avg line
  ctx.strokeStyle = '#ffa62b';
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 3]);
  ctx.beginPath();
  for (let i = 0; i < hist.length; i++) {
    const x = pad.left + (i / (hist.length - 1)) * pw;
    const y = h - pad.bottom - hist[i].avg * ph;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.setLineDash([]);

  // Diversity line
  ctx.strokeStyle = '#6c63ff';
  ctx.lineWidth = 1;
  ctx.setLineDash([2, 4]);
  ctx.beginPath();
  for (let i = 0; i < hist.length; i++) {
    const x = pad.left + (i / (hist.length - 1)) * pw;
    const y = h - pad.bottom - (hist[i].diversity || 0) * ph;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.setLineDash([]);

  // Legend
  ctx.font = '8px Inter, sans-serif';
  ctx.textAlign = 'left';
  const ly = pad.top + 9;
  ctx.fillStyle = '#4ecdc4'; ctx.fillText('● best', pad.left + 2, ly);
  ctx.fillStyle = '#ffa62b'; ctx.fillText('● avg', pad.left + 42, ly);
  ctx.fillStyle = '#6c63ff'; ctx.fillText('● div', pad.left + 76, ly);
}

// --- Genome Display ---
function updateGenomeDisplay() {
  if (!state.population.length) return;
  const indices = Array.from({ length: state.population.length }, (_, i) => i);
  indices.sort((a, b) => state.fitnesses[b] - state.fitnesses[a]);
  const idx = indices[state.selectedIdx] ?? indices[0];
  const g = state.population[idx];
  const f = state.fitnesses[idx];
  if (!g) return;

  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  $genomeDisplay.innerHTML = `
    <div class="field">
      <div class="field-label">Fitness</div>
      <div class="field-value" style="color:var(--green);font-size:1rem;font-weight:700">${f.toFixed(4)}</div>
    </div>
    <div class="field">
      <div class="field-label">Axiom</div>
      <div class="field-value">${esc(g.axiom)}</div>
    </div>
    <div class="field">
      <div class="field-label">Rule F →</div>
      <div class="field-value">${esc(g.ruleF)}</div>
    </div>
    <div class="field">
      <div class="field-label">Rule A →</div>
      <div class="field-value">${esc(g.ruleA || '—')}</div>
    </div>
    ${g.ruleB ? `<div class="field"><div class="field-label">Rule B →</div><div class="field-value">${esc(g.ruleB)}</div></div>` : ''}
    <div class="field">
      <div class="field-label">Angle</div>
      <div class="field-value">${g.angle.toFixed(1)}° (start: ${(g.startAngle || -90).toFixed(0)}°)</div>
    </div>
    <div class="field">
      <div class="field-label">Iterations / Segment</div>
      <div class="field-value">${g.iterations} / ${g.segLen.toFixed(1)}</div>
    </div>
    ${g._origin ? `<div class="field"><div class="field-label">Origin</div><div class="field-value">${g._origin}${g._mutations?.length ? ' + mutations: ' + g._mutations.join(', ') : ''}</div></div>` : ''}
  `;
}

// --- GA Loop ---
function initPopulation() {
  state.population = Array.from({ length: state.popSize }, () => randomGenome());
  state.fitnesses = new Array(state.popSize).fill(0);
  state.generation = 0;
  state.fitnessHistory = [];
  state.bestFitness = 0;
  state.bestGenome = null;
  state.selectedIdx = 0;
  state.diversity = 0;
  evaluateAll();
  updateGrid();
  updateStats();
  drawFitnessGraph();
  updateGenomeDisplay();
}

function evaluateAll() {
  for (let i = 0; i < state.population.length; i++) {
    const mask = renderGenome(state.population[i], MASK_SIZE);
    state.fitnesses[i] = fitness(mask, state.targetMask);
  }
}

function step() {
  state.population = evolve(state.population, state.fitnesses, {
    elitism: state.elitism,
    mutationRate: state.mutationRate,
    crossoverRate: state.crossoverRate,
  });
  evaluateAll();
  state.generation++;

  const best = Math.max(...state.fitnesses);
  const avg = state.fitnesses.reduce((s, v) => s + v, 0) / state.fitnesses.length;

  // Compute diversity every 5 gens for perf
  if (state.generation % 5 === 0) {
    state.diversity = computeDiversity(state.population);
  }

  state.fitnessHistory.push({ best, avg, diversity: state.diversity });
}

let animId = null;

function loop() {
  if (!state.running) return;
  for (let i = 0; i < state.speed; i++) step();
  updateGrid();
  updateStats();
  drawFitnessGraph();
  updateGenomeDisplay();
  animId = requestAnimationFrame(loop);
}

// --- Controls ---
$btnStart.onclick = () => {
  if (!state.targetMask) updateTargetMask();
  if (!state.population.length) initPopulation();
  state.running = true;
  $btnStart.disabled = true;
  $btnStop.disabled = false;
  loop();
};

$btnStop.onclick = () => {
  state.running = false;
  $btnStart.disabled = false;
  $btnStop.disabled = true;
  if (animId) cancelAnimationFrame(animId);
};

$btnReset.onclick = () => {
  state.running = false;
  $btnStart.disabled = false;
  $btnStop.disabled = true;
  if (animId) cancelAnimationFrame(animId);
  initPopulation();
};

// --- Init ---
createGridCells();
updateTargetMask();
initPopulation();
