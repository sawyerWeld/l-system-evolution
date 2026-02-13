// Genetic Algorithm for L-System parameter evolution
// Improved based on literature review (Ochoa 1998, Bao & Guo 2009, Bernard & McQuillan 2021, Beaumont & Stepney 2018)

import { expandLSystem, turtleInterpret, renderToMask } from './lsystem.js';

const RULE_CHARS = 'FF+-[]AB';
const DRAW_CHARS = 'FAB';

// Known plant-like rule fragments for seeding (from classical L-system literature)
const SEED_AXIOMS = ['F', 'A', 'FA', 'F[+F]F', 'F[-F][+F]F', 'F[+A][-A]F', 'A', 'F[+F][-F]F'];
const SEED_FRAGMENTS = [
  'F[+F]F[-F]F',    // Sierpinski-like branching
  'F[+F][-F]',      // Symmetric branch
  'FF+[+F-F-F]-[-F+F+F]', // Koch-ish plant
  'F[-F]F[+F][F]',  // Asymmetric bush
  'F[+A]F[-A]+A',   // Two-symbol branching
  'F[-F][+F]',      // Simple fork
  'FF[-F+F+F]+[+F-F-F]',  // Realistic plant (from ABOP)
  'F[+F]F[-F]+F',   // Spiral tendency
  'A[-B]+B',        // Multi-symbol
  'F[++F][-FF]F',   // Wide branching
];

function rf(min, max) { return min + Math.random() * (max - min); }
function ri(min, max) { return Math.floor(rf(min, max + 1)); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function randomRule(minLen = 3, maxLen = 12) {
  const len = ri(minLen, maxLen);
  let rule = '';
  let bracketDepth = 0;
  for (let i = 0; i < len; i++) {
    if (bracketDepth > 0 && Math.random() < 0.3) {
      rule += ']'; bracketDepth--;
    } else if (bracketDepth < 2 && Math.random() < 0.2 && i < len - 2) {
      rule += '['; bracketDepth++;
    } else {
      rule += pick(RULE_CHARS.replace('[', '').replace(']', ''));
    }
  }
  while (bracketDepth > 0) { rule += ']'; bracketDepth--; }
  return rule;
}

function ensureDrawing(rule) {
  if (!rule.split('').some(c => DRAW_CHARS.includes(c))) return 'F' + rule;
  return rule;
}

// Balance brackets in a rule string — ensures valid L-system syntax
function balanceBrackets(str) {
  let depth = 0, result = '';
  for (const c of str) {
    if (c === '[') { depth++; result += c; }
    else if (c === ']') { if (depth > 0) { depth--; result += c; } }
    else { result += c; }
  }
  while (depth > 0) { result += ']'; depth--; }
  return result;
}

// Seeded initialization: mix random rules with known plant fragments (Beaumont & Stepney 2018)
export function randomGenome({ seeded = true } = {}) {
  const hasB = Math.random() < 0.5;

  // 40% chance to seed from known fragments
  const useSeed = seeded && Math.random() < 0.4;

  let ruleF, ruleA, ruleB;
  if (useSeed) {
    ruleF = pick(SEED_FRAGMENTS);
    ruleA = Math.random() < 0.5 ? pick(SEED_FRAGMENTS) : ensureDrawing(randomRule(3, 12));
    ruleB = hasB ? (Math.random() < 0.3 ? pick(SEED_FRAGMENTS) : ensureDrawing(randomRule(3, 10))) : null;
  } else {
    ruleF = ensureDrawing(randomRule(4, 15));
    ruleA = ensureDrawing(randomRule(3, 12));
    ruleB = hasB ? ensureDrawing(randomRule(3, 10)) : null;
  }

  return {
    axiom: pick(SEED_AXIOMS),
    ruleF,
    ruleA,
    ruleB,
    angle: rf(15, 50),
    startAngle: -90,
    iterations: ri(2, 5),
    segLen: rf(3, 10),
  };
}

export function renderGenome(genome, maskSize) {
  try {
    const rules = { F: genome.ruleF };
    if (genome.ruleA) rules.A = genome.ruleA;
    if (genome.ruleB) rules.B = genome.ruleB;
    const str = expandLSystem(genome.axiom, rules, genome.iterations);
    if (str.length < 2) return null;
    const segments = turtleInterpret(str, genome.angle, genome.segLen, genome.startAngle);
    if (segments.length === 0 || segments.length > 20000) return null;
    return renderToMask(segments, maskSize);
  } catch { return null; }
}

// --- Fitness Functions ---

// Chamfer distance on binary masks (literature: fast, smooth, better gradient for thin structures)
// Returns normalized similarity in [0, 1] — higher is better
function chamferSimilarity(candidateMask, targetMask, width) {
  const height = candidateMask.length / width;

  // Build distance transform of target using fast approximation
  const targetDT = distanceTransform(targetMask, width, height);
  const candDT = distanceTransform(candidateMask, width, height);

  // Average distance of candidate pixels to nearest target pixel (and vice versa)
  let sumCandToTarget = 0, candCount = 0;
  let sumTargetToCand = 0, targetCount = 0;

  for (let i = 0; i < candidateMask.length; i++) {
    if (candidateMask[i]) { sumCandToTarget += targetDT[i]; candCount++; }
    if (targetMask[i]) { sumTargetToCand += candDT[i]; targetCount++; }
  }

  if (candCount === 0 || targetCount === 0) return 0;

  const avgCandToTarget = sumCandToTarget / candCount;
  const avgTargetToCand = sumTargetToCand / targetCount;
  const chamfer = (avgCandToTarget + avgTargetToCand) / 2;

  // Normalize: max possible distance is ~diagonal, convert to similarity
  const maxDist = Math.sqrt(width * width + height * height);
  return Math.max(0, 1 - chamfer / (maxDist * 0.15));
}

// Fast approximate distance transform (Manhattan-based, two-pass)
function distanceTransform(mask, width, height) {
  const INF = width + height;
  const dt = new Float32Array(mask.length);

  // Initialize
  for (let i = 0; i < mask.length; i++) dt[i] = mask[i] ? 0 : INF;

  // Forward pass
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      if (x > 0) dt[i] = Math.min(dt[i], dt[i - 1] + 1);
      if (y > 0) dt[i] = Math.min(dt[i], dt[i - width] + 1);
    }
  }

  // Backward pass
  for (let y = height - 1; y >= 0; y--) {
    for (let x = width - 1; x >= 0; x--) {
      const i = y * width + x;
      if (x < width - 1) dt[i] = Math.min(dt[i], dt[i + 1] + 1);
      if (y < height - 1) dt[i] = Math.min(dt[i], dt[i + width] + 1);
    }
  }

  return dt;
}

// Branch tip counting for topological similarity
function countBranchTips(mask, width) {
  const height = mask.length / width;
  let tips = 0;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x;
      if (!mask[i]) continue;
      // Count 4-connected neighbors
      let neighbors = 0;
      if (mask[i - 1]) neighbors++;
      if (mask[i + 1]) neighbors++;
      if (mask[i - width]) neighbors++;
      if (mask[i + width]) neighbors++;
      if (neighbors === 1) tips++;
    }
  }
  return tips;
}

// Improved fitness: IoU + Chamfer + topology penalty (literature-informed)
export function fitness(candidateMask, targetMask, maskSize) {
  if (!candidateMask) return 0;

  const len = targetMask.length;
  const width = maskSize || Math.round(Math.sqrt(len));

  // IoU (intersection over union)
  let intersection = 0, union = 0;
  for (let i = 0; i < len; i++) {
    const a = candidateMask[i], b = targetMask[i];
    if (a && b) intersection++;
    if (a || b) union++;
  }
  if (union === 0) return 0;
  const iou = intersection / union;

  // Size penalty
  const targetPixels = targetMask.reduce((s, v) => s + v, 0);
  const candPixels = candidateMask.reduce((s, v) => s + v, 0);
  const sizePenalty = targetPixels > 0 ? 1 - Math.abs(candPixels - targetPixels) / (targetPixels + candPixels + 1) : 0;

  // Chamfer distance similarity (smooth signal even when IoU is low)
  const chamfer = chamferSimilarity(candidateMask, targetMask, width);

  // Topology: branch tip count similarity (lightweight structural comparison)
  const targetTips = countBranchTips(targetMask, width);
  const candTips = countBranchTips(candidateMask, width);
  const tipSimilarity = targetTips > 0 ? 1 - Math.min(1, Math.abs(candTips - targetTips) / (targetTips + 1)) : 1;

  // Weighted combination:
  // - Chamfer (0.35): smooth gradient, good for guiding early evolution
  // - IoU (0.35): precise overlap, good for refinement
  // - Size penalty (0.15): prevents degenerate solutions
  // - Topology (0.15): structural similarity (branch count)
  return chamfer * 0.35 + iou * 0.35 + sizePenalty * 0.15 + tipSimilarity * 0.15;
}

function tournamentSelect(pop, fitnesses, k = 3) {
  let bestIdx = Math.floor(Math.random() * pop.length);
  for (let i = 1; i < k; i++) {
    const idx = Math.floor(Math.random() * pop.length);
    if (fitnesses[idx] > fitnesses[bestIdx]) bestIdx = idx;
  }
  return { genome: pop[bestIdx], index: bestIdx };
}

// --- Bracket-Aware Mutation Operators ---

// Find matching bracket pairs in a rule string
function findBracketPairs(rule) {
  const pairs = []; // [{open, close}]
  const stack = [];
  for (let i = 0; i < rule.length; i++) {
    if (rule[i] === '[') stack.push(i);
    else if (rule[i] === ']' && stack.length > 0) {
      pairs.push({ open: stack.pop(), close: i });
    }
  }
  return pairs;
}

// Bracket-aware subtree mutation: replace content of a bracketed branch
function mutateBranch(rule) {
  const pairs = findBracketPairs(rule);
  if (pairs.length === 0) return rule;
  const pair = pick(pairs);
  const newContent = randomRule(2, 6);
  return rule.slice(0, pair.open + 1) + newContent + rule.slice(pair.close);
}

// Duplicate a bracketed branch (macro-mutation for growth)
function duplicateBranch(rule) {
  const pairs = findBracketPairs(rule);
  if (pairs.length === 0) return rule;
  const pair = pick(pairs);
  const branch = rule.slice(pair.open, pair.close + 1);
  return rule.slice(0, pair.close + 1) + branch + rule.slice(pair.close + 1);
}

// Swap two bracketed branches
function swapBranches(rule) {
  const pairs = findBracketPairs(rule);
  if (pairs.length < 2) return rule;
  const [p1, p2] = [pick(pairs), pick(pairs)];
  if (p1.open === p2.open) return rule; // same branch
  const b1 = rule.slice(p1.open, p1.close + 1);
  const b2 = rule.slice(p2.open, p2.close + 1);
  // Only swap if non-overlapping
  if (p1.close < p2.open) {
    return rule.slice(0, p1.open) + b2 + rule.slice(p1.close + 1, p2.open) + b1 + rule.slice(p2.close + 1);
  } else if (p2.close < p1.open) {
    return rule.slice(0, p2.open) + b1 + rule.slice(p2.close + 1, p1.open) + b2 + rule.slice(p1.close + 1);
  }
  return rule; // overlapping, skip
}

// Insert a new bracketed branch at a random position
function insertBranch(rule) {
  const pos = ri(0, rule.length);
  const sign = pick(['+', '-']);
  const content = randomRule(1, 4);
  return rule.slice(0, pos) + '[' + sign + content + ']' + rule.slice(pos);
}

function mutateRule(rule) {
  if (!rule) return rule;

  // Choose mutation operator with weights favoring bracket-aware ops
  const ops = [
    { op: 'insert', w: 1 },
    { op: 'delete', w: 1 },
    { op: 'change', w: 2 },
    { op: 'swap', w: 0.5 },
    { op: 'branch-mutate', w: 1.5 },   // bracket-aware: replace branch content
    { op: 'branch-dup', w: 0.5 },       // macro: duplicate a branch
    { op: 'branch-swap', w: 0.5 },      // bracket-aware: swap two branches
    { op: 'branch-insert', w: 1 },      // insert new bracket group
    { op: 'seed-splice', w: 0.5 },      // splice in a known fragment
  ];
  const totalW = ops.reduce((s, o) => s + o.w, 0);
  let r = Math.random() * totalW;
  let op = ops[0].op;
  for (const o of ops) {
    r -= o.w;
    if (r <= 0) { op = o.op; break; }
  }

  let chars = rule.split('');
  let result;

  switch (op) {
    case 'insert':
      chars.splice(ri(0, chars.length), 0, pick(RULE_CHARS));
      result = balanceBrackets(chars.join(''));
      break;
    case 'delete':
      if (chars.length > 2) chars.splice(ri(0, chars.length - 1), 1);
      result = balanceBrackets(chars.join(''));
      break;
    case 'change':
      chars[ri(0, chars.length - 1)] = pick(RULE_CHARS);
      result = balanceBrackets(chars.join(''));
      break;
    case 'swap':
      if (chars.length > 1) {
        const i = ri(0, chars.length - 1), j = ri(0, chars.length - 1);
        [chars[i], chars[j]] = [chars[j], chars[i]];
      }
      result = balanceBrackets(chars.join(''));
      break;
    case 'branch-mutate':
      result = balanceBrackets(mutateBranch(rule));
      break;
    case 'branch-dup':
      result = balanceBrackets(duplicateBranch(rule));
      break;
    case 'branch-swap':
      result = balanceBrackets(swapBranches(rule));
      break;
    case 'branch-insert':
      result = balanceBrackets(insertBranch(rule));
      break;
    case 'seed-splice': {
      // Splice a known fragment into the rule at a random point
      const frag = pick(SEED_FRAGMENTS);
      const cut = ri(0, rule.length);
      const fragCut = ri(1, Math.min(frag.length, 8));
      result = balanceBrackets(rule.slice(0, cut) + frag.slice(0, fragCut) + rule.slice(cut));
      break;
    }
    default:
      result = rule;
  }

  return ensureDrawing(result).slice(0, 30);
}

export function mutate(genome, rate = 0.3) {
  const g = { ...genome };
  const mutations = [];
  if (Math.random() < rate) { g.ruleF = mutateRule(g.ruleF); mutations.push('ruleF'); }
  if (Math.random() < rate) { g.ruleA = mutateRule(g.ruleA); mutations.push('ruleA'); }
  if (g.ruleB && Math.random() < rate) { g.ruleB = mutateRule(g.ruleB); mutations.push('ruleB'); }
  if (Math.random() < rate * 0.5) {
    const angleDelta = rate > 0.5 ? rf(-25, 25) : rf(-8, 8);
    g.angle = Math.max(5, Math.min(90, g.angle + angleDelta));
    mutations.push('angle');
  }
  if (Math.random() < rate * 0.4) { g.startAngle = g.startAngle + rf(-30, 30); mutations.push('startAngle'); }
  if (Math.random() < rate * 0.3) { g.iterations = Math.max(2, Math.min(5, g.iterations + pick([-1, 1]))); mutations.push('iterations'); }
  if (Math.random() < rate * 0.5) { g.segLen = Math.max(1, Math.min(15, g.segLen + rf(-2, 2))); mutations.push('segLen'); }
  if (Math.random() < rate * 0.15) { g.axiom = pick(SEED_AXIOMS); mutations.push('axiom'); }
  if (!g.ruleB && Math.random() < rate * 0.08) {
    g.ruleB = ensureDrawing(randomRule(3, 10));
    mutations.push('addRuleB');
  }
  if (!g.ruleA && Math.random() < rate * 0.08) {
    g.ruleA = ensureDrawing(randomRule(3, 12));
    mutations.push('addRuleA');
  }
  if (g.ruleB && Math.random() < rate * 0.05) {
    g.ruleB = null;
    mutations.push('removeRuleB');
  }
  if (g.ruleA && Math.random() < rate * 0.05) {
    g.ruleA = null;
    mutations.push('removeRuleA');
  }
  g._mutations = mutations;
  return g;
}

// Improved crossover: uniform + bracket-aware single-point splice on rules
export function crossover(a, b) {
  const child = { ...a };
  const fromB = [];

  // Uniform crossover on whole rules
  if (Math.random() < 0.5) { child.ruleF = b.ruleF; fromB.push('ruleF'); }
  if (Math.random() < 0.5) { child.ruleA = b.ruleA; fromB.push('ruleA'); }
  if (Math.random() < 0.5) { child.ruleB = b.ruleB; fromB.push('ruleB'); }
  if (Math.random() < 0.5) { child.angle = b.angle; fromB.push('angle'); }
  if (Math.random() < 0.5) { child.startAngle = b.startAngle; fromB.push('startAngle'); }
  if (Math.random() < 0.5) { child.iterations = b.iterations; fromB.push('iterations'); }
  if (Math.random() < 0.5) { child.segLen = b.segLen; fromB.push('segLen'); }
  if (Math.random() < 0.3) { child.axiom = b.axiom; fromB.push('axiom'); }

  // Bracket-aware crossover: splice at bracket boundaries when possible
  if (Math.random() < 0.35) {
    const rA = a.ruleF, rB = b.ruleF;
    // Try to find bracket boundary in both
    const aBrackets = findBracketPairs(rA);
    const bBrackets = findBracketPairs(rB);
    if (aBrackets.length > 0 && bBrackets.length > 0) {
      // Take prefix from A up to a bracket close, suffix from B after a bracket close
      const aEnd = pick(aBrackets).close + 1;
      const bStart = pick(bBrackets).close + 1;
      child.ruleF = ensureDrawing(balanceBrackets(
        (rA.slice(0, aEnd) + rB.slice(bStart)).slice(0, 30)
      ));
      fromB.push('ruleF-bracket-splice');
    } else {
      // Fallback: simple single-point crossover
      const cut = ri(1, Math.min(rA.length, rB.length) - 1);
      child.ruleF = ensureDrawing(balanceBrackets(
        (rA.slice(0, cut) + rB.slice(cut)).slice(0, 30)
      ));
      fromB.push('ruleF-splice');
    }
  }

  // Also splice ruleA sometimes
  if (Math.random() < 0.2 && a.ruleA && b.ruleA) {
    const rA = a.ruleA, rB = b.ruleA;
    const cut = ri(1, Math.min(rA.length, rB.length) - 1);
    child.ruleA = ensureDrawing(balanceBrackets(
      (rA.slice(0, cut) + rB.slice(cut)).slice(0, 30)
    ));
    fromB.push('ruleA-splice');
  }

  // Parameter blending: interpolate numeric params instead of binary swap (Bao & Guo 2009)
  if (Math.random() < 0.25) {
    const t = Math.random();
    child.angle = a.angle * t + b.angle * (1 - t);
    child.startAngle = a.startAngle * t + b.startAngle * (1 - t);
    child.segLen = a.segLen * t + b.segLen * (1 - t);
    fromB.push('param-blend');
  }

  child._fromB = fromB;
  return child;
}

// Compute diversity: average pairwise genome distance
export function computeDiversity(population) {
  const n = Math.min(population.length, 20);
  let totalDist = 0, count = 0;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const a = population[i], b = population[j];
      let dist = 0;
      dist += levenshtein(a.ruleF, b.ruleF) / Math.max(a.ruleF.length, b.ruleF.length, 1);
      dist += Math.abs(a.angle - b.angle) / 85;
      dist += Math.abs((a.startAngle || -90) - (b.startAngle || -90)) / 360;
      dist += Math.abs(a.segLen - b.segLen) / 14;
      dist += a.iterations !== b.iterations ? 0.5 : 0;
      totalDist += dist / 5;
      count++;
    }
  }
  return count > 0 ? totalDist / count : 0;
}

function levenshtein(a, b) {
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;
  const m = a.length, n = b.length;
  let prev = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    const curr = [i];
    for (let j = 1; j <= n; j++) {
      curr[j] = Math.min(
        prev[j] + 1, curr[j - 1] + 1,
        prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
    prev = curr;
  }
  return prev[n];
}

export function evolve(population, fitnesses, { elitism = 2, mutationRate = 0.3, crossoverRate = 0.7 } = {}) {
  const nextPop = [];
  const n = population.length;
  const indices = Array.from({ length: n }, (_, i) => i);
  indices.sort((a, b) => fitnesses[b] - fitnesses[a]);

  const lineage = [];

  // Adaptive mutation: increase rate when diversity is low (anti-stagnation)
  const diversity = computeDiversity(population);
  const adaptiveMutRate = diversity < 0.15 ? Math.min(0.6, mutationRate * 1.8) : mutationRate;

  // Elitism: keep top individuals
  for (let i = 0; i < elitism; i++) {
    const g = { ...population[indices[i]] };
    g._origin = 'elite';
    nextPop.push(g);
    lineage.push({ type: 'elite', index: indices[i] });
  }

  // Inject random immigrants when diversity is very low (diversity maintenance)
  const immigrantCount = diversity < 0.1 ? Math.max(1, Math.floor(n * 0.08)) : 0;
  for (let i = 0; i < immigrantCount && nextPop.length < n; i++) {
    const g = randomGenome();
    g._origin = 'immigrant';
    nextPop.push(g);
    lineage.push({ type: 'immigrant' });
  }

  while (nextPop.length < n) {
    const p1 = tournamentSelect(population, fitnesses);
    let child;
    let info;

    if (Math.random() < crossoverRate) {
      const p2 = tournamentSelect(population, fitnesses);
      child = crossover(p1.genome, p2.genome);
      child._origin = 'crossover';
      info = { type: 'crossover', parent1: p1.index, parent2: p2.index, fromB: child._fromB };
    } else {
      child = { ...p1.genome };
      child._origin = 'clone';
      info = { type: 'clone', parent: p1.index };
    }

    child = mutate(child, adaptiveMutRate);
    info.mutations = child._mutations;
    nextPop.push(child);
    lineage.push(info);
  }

  nextPop._lineage = lineage;
  return nextPop;
}
