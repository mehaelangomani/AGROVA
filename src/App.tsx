import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, CheckCircle2, ChevronDown, Clock3, Droplets, Leaf, LandPlot, Sprout, Wallet, X } from 'lucide-react';

const BG_IMAGE_1 =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260609_195923_b0ba8ace-1d1d-4f2c-9a28-1ab84b330680.png&w=1280&q=85';
const BG_IMAGE_2 =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260609_201152_bba90a12-bf12-459f-91f0-51f237dbaf3b.png&w=1280&q=85';

const SPOTLIGHT_R = 260;
type Season = 'Kharif' | 'Rabi' | 'Zaid';
type AlgorithmId = 'brute' | 'backtracking' | 'dp' | 'branchbound';
type Inputs = { land: number; budget: number; water: number; season: Season };
type Crop = { name: string; seasons: Season[]; cost: number; water: number; profit: number; note: string };
type Plan = { crop: Crop; acres: number };
type Result = {
  id: AlgorithmId; title: string; plans: Plan[]; profit: number; cost: number; water: number;
  explored: number; elapsed: number; exact: boolean; status: 'completed' | 'heuristic' | 'rejected'; explanation: string[]; complexity: string; space: string;
};

const CROPS: Crop[] = [
  { name: 'Rice', seasons: ['Kharif', 'Rabi'], cost: 0.42, water: 12, profit: 0.62, note: 'High water demand' },
  { name: 'Maize', seasons: ['Kharif', 'Rabi'], cost: 0.28, water: 5, profit: 0.43, note: 'Moderate water demand' },
  { name: 'Groundnut', seasons: ['Kharif', 'Rabi'], cost: 0.35, water: 4, profit: 0.52, note: 'Oilseed crop' },
  { name: 'Millets', seasons: ['Kharif', 'Rabi'], cost: 0.22, water: 3, profit: 0.34, note: 'Lower water demand' },
  { name: 'Cotton', seasons: ['Kharif'], cost: 0.40, water: 7, profit: 0.59, note: 'Longer growing period' },
  { name: 'Green gram', seasons: ['Kharif', 'Rabi', 'Zaid'], cost: 0.19, water: 3.5, profit: 0.32, note: 'Short-duration pulse' },
  { name: 'Watermelon', seasons: ['Zaid'], cost: 0.31, water: 5.5, profit: 0.49, note: 'Warm-season crop' },
  { name: 'Sesame', seasons: ['Kharif', 'Zaid'], cost: 0.24, water: 3.2, profit: 0.38, note: 'Drought-tolerant oilseed' },
];

const money = (value: number) => `₹${value.toFixed(2)} lakh`;
const num = (value: number) => Number.isInteger(value) ? String(value) : value.toFixed(1);

function RevealLayer({ image, cursorX, cursorY }: { image: string; cursorX: number; cursorY: number }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const revealRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ width: typeof window !== 'undefined' ? window.innerWidth : 1440, height: typeof window !== 'undefined' ? window.innerHeight : 900 });

  useEffect(() => {
    const updateSize = () => {
      const width = window.innerWidth, height = window.innerHeight;
      if (canvasRef.current) { canvasRef.current.width = width; canvasRef.current.height = height; }
      setSize({ width, height });
    };
    updateSize(); window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  useLayoutEffect(() => {
    const canvas = canvasRef.current, revealEl = revealRef.current;
    if (!canvas || !revealEl) return;
    if (canvas.width !== size.width || canvas.height !== size.height) { canvas.width = size.width; canvas.height = size.height; }
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const gradient = ctx.createRadialGradient(cursorX, cursorY, 0, cursorX, cursorY, SPOTLIGHT_R);
    gradient.addColorStop(0, 'rgba(255,255,255,1)'); gradient.addColorStop(0.4, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.6, 'rgba(255,255,255,0.75)'); gradient.addColorStop(0.75, 'rgba(255,255,255,0.4)');
    gradient.addColorStop(0.88, 'rgba(255,255,255,0.12)'); gradient.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gradient; ctx.beginPath(); ctx.arc(cursorX, cursorY, SPOTLIGHT_R, 0, Math.PI * 2); ctx.fill();
    const maskValue = `url("${canvas.toDataURL()}")`;
    revealEl.style.maskImage = maskValue; revealEl.style.webkitMaskImage = maskValue;
    revealEl.style.maskSize = '100% 100%'; revealEl.style.webkitMaskSize = '100% 100%';
    revealEl.style.maskRepeat = 'no-repeat'; revealEl.style.webkitMaskRepeat = 'no-repeat';
  }, [cursorX, cursorY, size]);

  return <>
    <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" style={{ display: 'none' }} />
    <div ref={revealRef} className="absolute inset-0 bg-center bg-cover bg-no-repeat z-30 pointer-events-none"
      style={{ backgroundImage: `url("${image}")`, maskImage: 'linear-gradient(transparent, transparent)', WebkitMaskImage: 'linear-gradient(transparent, transparent)', maskSize: '100% 100%', WebkitMaskSize: '100% 100%' }} />
  </>;
}

function totals(plans: Plan[]) {
  return plans.reduce((acc, item) => ({
    land: acc.land + item.acres,
    cost: acc.cost + item.crop.cost * item.acres,
    water: acc.water + item.crop.water * item.acres,
    profit: acc.profit + item.crop.profit * item.acres,
  }), { land: 0, cost: 0, water: 0, profit: 0 });
}

function makeResult(id: AlgorithmId, title: string, plans: Plan[], explored: number, started: number, exact: boolean, status: 'completed' | 'heuristic' | 'rejected', explanation: string[], complexity: string, space: string): Result {
  const t = totals(plans);
  return { id, title, plans: plans.filter(p => p.acres > 0), profit: t.profit, cost: t.cost, water: t.water, explored, elapsed: performance.now() - started, exact, status, explanation, complexity, space };
}

function plansFromCounts(crops: Crop[], counts: number[]): Plan[] {
  return counts.map((acres, i) => ({ crop: crops[i], acres })).filter(plan => plan.acres > 0);
}

function bruteForce(crops: Crop[], input: Inputs): Result {
  const started = performance.now();
  let explored = 0;

  // Crop prices are exact hundredths of a lakh, and water needs are exact tenths.
  // Limits are floored, not rounded, so the search cannot spend more than the farmer entered.
  const BUDGET_SCALE = 100;
  const WATER_SCALE = 10;
  const PROFIT_SCALE = 100;
  const budgetLimit = Math.floor(input.budget * BUDGET_SCALE + 1e-4);
  const waterLimit = Math.floor(input.water * WATER_SCALE + 1e-4);
  const scaled = crops.map(crop => ({
    cost: Math.round(crop.cost * BUDGET_SCALE),
    water: Math.round(crop.water * WATER_SCALE),
    profit: Math.round(crop.profit * PROFIT_SCALE),
  }));

  type SelectionUnit = { cropIndex: number; cost: number; water: number; profit: number };

  const units: SelectionUnit[] = [];
  for (let i = 0; i < crops.length; i++) {
    const crop = scaled[i];
    const maxAcres = Math.max(0, Math.min(
      input.land,
      Math.floor(budgetLimit / crop.cost),
      Math.floor(waterLimit / crop.water)
    ));
    for (let a = 0; a < maxAcres; a++) {
      units.push({ cropIndex: i, cost: crop.cost, water: crop.water, profit: crop.profit });
    }
  }

  const totalCombinations = units.length >= 63 ? Infinity : Math.pow(2, units.length);
  const BINARY_LIMIT = Math.pow(2, 20);
  const RECURSIVE_STATE_LIMIT = 500000;

  const noAllocation = (why: string[]): Result => makeResult('brute', 'Brute Force', [], explored, started, true, 'completed',
    ['No feasible crop allocation found.', ...why],
    explored === 0 ? 'O(1)' : 'O(Π(maxAcres_i + 1))', 'O(C)');

  if (crops.length === 0 || units.length === 0) {
    return noAllocation(['No eligible crop can take even one whole acre within the land, budget and water limits.']);
  }

  if (totalCombinations <= BINARY_LIMIT) {
    let bestProfit = 0;
    let bestAllocation = Array(crops.length).fill(0);

    for (let mask = 0; mask < totalCombinations; mask++) {
      explored++;
      let tempLand = 0;
      let tempCost = 0;
      let tempWater = 0;
      let tempProfit = 0;
      const tempAllocation = Array(crops.length).fill(0);

      for (let i = 0; i < units.length; i++) {
        if ((mask & (1 << i)) !== 0) {
          const unit = units[i];
          tempLand += 1;
          tempCost += unit.cost;
          tempWater += unit.water;
          tempProfit += unit.profit;
          tempAllocation[unit.cropIndex] += 1;
        }
      }

      if (tempLand <= input.land && tempCost <= budgetLimit && tempWater <= waterLimit && tempProfit > bestProfit) {
        bestProfit = tempProfit;
        bestAllocation = tempAllocation.slice();
      }
    }

    const plans = plansFromCounts(crops, bestAllocation);
    if (plans.length === 0) {
      return noAllocation(['Every binary acre-combination violated at least one resource limit.']);
    }

    return makeResult('brute', 'Brute Force', plans, explored, started, true, 'completed',
      [
        'Generate all possible binary combinations (2^n possibilities) where n = total potential acres across crops.',
        'For each combination, compute total land, budget, water, and profit from selected acre-units.',
        'Check whether the combination satisfies all three capacity constraints.',
        'If feasible and profit exceeds current maximum, update maxValue and bestCombination.',
        `Executed ${totalCombinations.toLocaleString()} combinations (${units.length} binary units).`
      ],
      `O(2^{${units.length}}) = O(2^{ΣmaxAcres})`, `O(${crops.length})`);
  }

  let bestProfit = 0;
  let bestAllocation = Array(crops.length).fill(0);
  const allocation = Array(crops.length).fill(0);
  let calls = 0;
  let aborted = false;

  const visit = (index: number, land: number, budget: number, water: number, profit: number) => {
    if (aborted) return;
    calls++;
    if (calls > RECURSIVE_STATE_LIMIT) {
      aborted = true;
      return;
    }
    if (index === crops.length) {
      explored++;
      if (profit > bestProfit) {
        bestProfit = profit;
        bestAllocation = allocation.slice();
      }
      return;
    }
    const crop = scaled[index];
    const max = Math.max(0, Math.min(
      input.land - land,
      Math.floor((budgetLimit - budget) / crop.cost),
      Math.floor((waterLimit - water) / crop.water)
    ));
    for (let qty = 0; qty <= max; qty++) {
      allocation[index] = qty;
      visit(index + 1, land + qty, budget + qty * crop.cost, water + qty * crop.water, profit + qty * crop.profit);
    }
    allocation[index] = 0;
  };

  visit(0, 0, 0, 0, 0);

  if (aborted) {
    return makeResult('brute', 'Brute Force', [], explored, started, false, 'rejected',
      [
        'Search space too large for exhaustive Brute Force.',
        `Binary combinations: ${totalCombinations === Infinity ? 'infinite' : totalCombinations.toLocaleString()} (${units.length} units).`,
        `Recursive enumeration stopped after ${RECURSIVE_STATE_LIMIT.toLocaleString()} states.`,
        'Brute Force cannot guarantee an exact result within practical time limits.',
        'Reduce land, budget, or water limits, or use Dynamic Programming or Branch and Bound for an exact solution.'
      ],
      `O(2^{ΣmaxAcres}) binary / O(Π(maxAcres_i + 1)) recursive`, `O(${crops.length})`);
  }

  const plans = plansFromCounts(crops, bestAllocation);
  if (plans.length === 0) {
    return noAllocation(['Every whole-acre allocation violated at least one resource limit.']);
  }

  return makeResult('brute', 'Brute Force', plans, explored, started, true, 'completed',
    [
      'Generate every feasible whole-acre allocation across the eligible crops.',
      'Check land, budget and water limits for each combination.',
      'Keep the combination with the highest total expected profit.',
      `Binary 0/1 representation would require ${totalCombinations === Infinity ? 'infinite' : totalCombinations.toLocaleString()} combinations (${units.length} units).`,
      `Recursive enumeration of acre counts used instead (mathematically equivalent for this bounded knapsack variant).`
    ],
    'O(Π(maxAcres_i + 1)) ⊆ O((L + 1)^C)', 'O(C) recursion');
}

function backtracking(crops: Crop[], input: Inputs): Result {
  const started = performance.now();
  const BACKTRACKING_CALL_LIMIT = 500000;
  let explored = 0;
  let calls = 0;
  let aborted = false;
  let bestProfit = 0;
  const allocation = Array(crops.length).fill(0);
  let bestAllocation = Array(crops.length).fill(0);
  const EPSILON = 1e-9;

  const visit = (
    index: number,
    remainingLand: number,
    remainingBudget: number,
    remainingWater: number,
    profit: number
  ) => {
    if (aborted) return;
    calls++;
    if (calls > BACKTRACKING_CALL_LIMIT) {
      aborted = true;
      return;
    }
    explored++;

    if (index === crops.length) {
      if (profit > bestProfit + EPSILON) {
        bestProfit = profit;
        bestAllocation = [...allocation];
      }
      return;
    }

    const crop = crops[index];
    const maxQty = Math.max(0, Math.min(
      remainingLand,
      Math.floor((remainingBudget + EPSILON) / crop.cost),
      Math.floor((remainingWater + EPSILON) / crop.water)
    ));

    // Try every feasible whole-acre quantity for this crop.
    for (let qty = 0; qty <= maxQty; qty++) {
      allocation[index] = qty;
      visit(
        index + 1,
        remainingLand - qty,
        remainingBudget - qty * crop.cost,
        remainingWater - qty * crop.water,
        profit + qty * crop.profit
      );
    }

    allocation[index] = 0;
  };

  visit(0, input.land, input.budget, input.water, 0);

  if (aborted) {
    const elapsed = performance.now() - started;
    return makeResult(
      'backtracking',
      'Backtracking',
      [],
      explored,
      started,
      false,
      'rejected',
      [
        'Search space too large for exhaustive Backtracking.',
        `Recursive enumeration stopped after ${BACKTRACKING_CALL_LIMIT.toLocaleString()} calls.`,
        'Reduce land, budget, or water limits, or use Dynamic Programming or Branch and Bound for an exact solution.'
      ],
      `O(Π(uᵢ + 1)) worst case`, `O(C) recursion depth`
    );
  }

  const plans = bestAllocation
    .map((acres, i) => ({ crop: crops[i], acres }))
    .filter(plan => plan.acres > 0);

  return makeResult(
    'backtracking',
    'Backtracking',
    plans,
    explored,
    started,
    true,
    'completed',
    [
      'Process the eligible crops recursively, one crop at a time.',
      'For the current crop, calculate the maximum whole-acre quantity allowed by the remaining land, budget and water.',
      'Explore every feasible quantity from zero up to that maximum, then move to the next crop.',
      'Backtrack by restoring the current crop allocation before exploring the next choice.',
      'Compare complete feasible allocations and retain the one with the highest expected profit.'
    ],
    'O(Π(uᵢ + 1)) worst case, where uᵢ is the feasible per-crop acreage bound',
    'O(C) recursion depth and allocation storage'
  );
}

function branchAndBound(crops: Crop[], input: Inputs): Result {
  const started = performance.now();
  const EPSILON = 1e-9;
  const NODE_LIMIT = 1000000;
  let explored = 0;
  let bestProfit = 0;
  let bestAllocation = Array(crops.length).fill(0);

  type SearchNode = {
    index: number;
    remainingLand: number;
    remainingBudget: number;
    remainingWater: number;
    profit: number;
    allocation: number[];
    upperBound: number;
  };

  const getMaxQty = (crop: Crop, land: number, budget: number, water: number) =>
    Math.max(0, Math.min(
      land,
      Math.floor((budget + EPSILON) / crop.cost),
      Math.floor((water + EPSILON) / crop.water)
    ));

  // Each relaxation drops two resource constraints. The per-crop cap still
  // respects all three remaining resources, so each value is an admissible UB.
  const fractionalRelaxation = (
    index: number,
    capacity: number,
    resource: 'land' | 'budget' | 'water',
    remainingLand: number,
    remainingBudget: number,
    remainingWater: number,
    currentProfit: number
  ) => {
    const candidates = crops.slice(index).map(crop => {
      const weight = resource === 'land' ? 1 : resource === 'budget' ? crop.cost : crop.water;
      const cap = getMaxQty(crop, remainingLand, remainingBudget, remainingWater);
      return { crop, weight, cap, ratio: crop.profit / weight };
    }).filter(item => item.cap > 0)
      .sort((a, b) => b.ratio - a.ratio);

    let available = capacity;
    let additionalProfit = 0;

    for (const item of candidates) {
      if (available <= EPSILON) break;
      const quantity = Math.min(item.cap, available / item.weight);
      additionalProfit += quantity * item.crop.profit;
      available -= quantity * item.weight;
    }

    return currentProfit + additionalProfit;
  };

  const calculateUpperBound = (node: Omit<SearchNode, 'upperBound'>) => {
    if (node.index >= crops.length) return node.profit;
    const landBound = fractionalRelaxation(
      node.index, node.remainingLand, 'land',
      node.remainingLand, node.remainingBudget, node.remainingWater, node.profit
    );
    const budgetBound = fractionalRelaxation(
      node.index, node.remainingBudget, 'budget',
      node.remainingLand, node.remainingBudget, node.remainingWater, node.profit
    );
    const waterBound = fractionalRelaxation(
      node.index, node.remainingWater, 'water',
      node.remainingLand, node.remainingBudget, node.remainingWater, node.profit
    );
    return Math.min(landBound, budgetBound, waterBound);
  };

  const rootWithoutBound = {
    index: 0,
    remainingLand: input.land,
    remainingBudget: input.budget,
    remainingWater: input.water,
    profit: 0,
    allocation: Array(crops.length).fill(0)
  };
  const stack: SearchNode[] = [{
    ...rootWithoutBound,
    upperBound: calculateUpperBound(rootWithoutBound)
  }];
  let hitNodeLimit = false;

  while (stack.length > 0) {
    if (explored >= NODE_LIMIT) {
      hitNodeLimit = true;
      break;
    }

    const node = stack.pop()!;
    explored++;

    if (node.upperBound <= bestProfit + EPSILON) {
      continue;
    }

    if (node.index === crops.length) {
      if (node.profit > bestProfit + EPSILON) {
        bestProfit = node.profit;
        bestAllocation = [...node.allocation];
      }
      continue;
    }

    const crop = crops[node.index];
    const maxQty = getMaxQty(
      crop, node.remainingLand, node.remainingBudget, node.remainingWater
    );

    // LIFO stack: pushing low quantities first explores high-profit quantities first.
    for (let qty = 0; qty <= maxQty; qty++) {
      const childWithoutBound = {
        index: node.index + 1,
        remainingLand: node.remainingLand - qty,
        remainingBudget: node.remainingBudget - qty * crop.cost,
        remainingWater: node.remainingWater - qty * crop.water,
        profit: node.profit + qty * crop.profit,
        allocation: [...node.allocation]
      };
      childWithoutBound.allocation[node.index] = qty;

      const upperBound = calculateUpperBound(childWithoutBound);
      if (upperBound > bestProfit + EPSILON) {
        stack.push({ ...childWithoutBound, upperBound });
      } else {
        }
    }
  }

  const plans = bestAllocation
    .map((acres, i) => ({ crop: crops[i], acres }))
    .filter(plan => plan.acres > 0);

  const complete = !hitNodeLimit;
  const result = makeResult(
    'branchbound',
    'Branch and Bound',
    plans,
    explored,
    started,
    complete,
    complete ? 'completed' : 'heuristic',
    [
      'Represent each partial crop allocation as a search node containing its remaining resources, current profit and allocation path.',
      'Calculate three fractional upper bounds: land-only, budget-only and water-only. Each relaxation is optimistic because it removes two constraints.',
      'Use the minimum of those valid upper bounds to estimate the best profit still reachable from the node.',
      'Expand feasible whole-acre quantities and prioritize promising branches using a depth-first stack.',
      'Prune a branch when its upper bound cannot beat the best complete allocation found so far.',
      complete
        ? 'The search stack was exhausted, so the best retained allocation is proven optimal.'
        : `The ${NODE_LIMIT.toLocaleString('en-IN')}-node safety limit was reached. The displayed allocation is feasible, but optimality was not proven.`
    ],
    'Worst case: O(Π(uᵢ + 1)); pruning often reduces explored nodes',
    'O(N × C) for the search stack and stored allocation paths'
  );
  return result;
}

function dynamicProgramming(crops: Crop[], input: Inputs): Result {
  const started = performance.now(); let explored = 0;
  const MAX_DP_STATES = 300000;
  const BUDGET_SCALE = 100;
  const WATER_SCALE = 10;
  const PROFIT_SCALE = 100;

  if (crops.length === 0) {
    const elapsed = performance.now() - started;
    return makeResult('dp', 'Dynamic Programming', [], 0, started, true, 'completed',
      ['No eligible crops for the selected season.'],
      'O(1)', 'O(1)');
  }

  const scaledCrops = crops.map(c => ({
    name: c.name,
    costInt: Math.round(c.cost * BUDGET_SCALE),
    waterInt: Math.round(c.water * WATER_SCALE),
    profitInt: Math.round(c.profit * PROFIT_SCALE),
  }));

  const budgetLimit = Math.floor(input.budget * BUDGET_SCALE + 1e-4);
  const waterLimit = Math.floor(input.water * WATER_SCALE + 1e-4);
  const landLimit = input.land;

  type State = { land: number; budget: number; water: number; profit: number; counts: number[] };
  let states = new Map<string, State>();
  states.set('0|0|0', { land: 0, budget: 0, water: 0, profit: 0, counts: Array(crops.length).fill(0) });

  for (let i = 0; i < crops.length; i++) {
    const crop = scaledCrops[i];
    const next = new Map<string, State>();

    for (const state of states.values()) {
      const maxQty = Math.max(0, Math.min(
        landLimit - state.land,
        Math.floor((budgetLimit - state.budget) / crop.costInt),
        Math.floor((waterLimit - state.water) / crop.waterInt)
      ));

      for (let qty = 0; qty <= maxQty; qty++) {
        explored++;
        const newLand = state.land + qty;
        const newBudget = state.budget + qty * crop.costInt;
        const newWater = state.water + qty * crop.waterInt;
        const key = `${newLand}|${newBudget}|${newWater}`;
        const newProfit = state.profit + qty * crop.profitInt;

        const existing = next.get(key);
        if (!existing) {
          if (next.size >= MAX_DP_STATES) {
            const elapsed = performance.now() - started;
            return makeResult('dp', 'Dynamic Programming', [], explored, started, false, 'rejected',
              [
                `DP state limit exceeded (${MAX_DP_STATES.toLocaleString()} states).`,
                `The resource combination space grew too large for exact bottom-up tabulation.`,
                `Layer ${i + 1} (${crop.name}) reached the limit while generating state ${key}.`,
                `Reduce land, budget, or water limits, or use Branch and Bound for an exact solution.`
              ],
              `O(C × min(S, ${MAX_DP_STATES}))`, `O(min(S, ${MAX_DP_STATES}) × C)`);
          }
          const counts = [...state.counts];
          counts[i] = qty;
          next.set(key, { land: newLand, budget: newBudget, water: newWater, profit: newProfit, counts });
        } else if (newProfit > existing.profit) {
          const counts = [...state.counts];
          counts[i] = qty;
          next.set(key, { land: newLand, budget: newBudget, water: newWater, profit: newProfit, counts });
        }
      }
    }

    states = next;
  }

  let best: State | undefined;
  for (const state of states.values()) if (!best || state.profit > best.profit) best = state;

  const plans = (best?.counts ?? []).map((acres, i) => ({ crop: crops[i], acres })).filter(p => p.acres > 0);

  const result = makeResult('dp', 'Dynamic Programming', plans, explored, started, true, 'completed',
    ['Build solutions crop by crop, keeping the best profit for each distinct resource-use state.',
     'Resources are tracked in integer units: acres, budget×100, water×10 — no floating-point accumulation.',
     'Reuse the stored best state instead of recomputing the same resource combination.',
     'Choose the feasible final state with the highest profit.'],
    `O(C × S × L) capped at ${MAX_DP_STATES} states`, `O(S × C) capped at ${MAX_DP_STATES} states`);
  return result;
}

function runAlgorithms(input: Inputs): Result[] {
  const eligible = CROPS.filter(c => c.seasons.includes(input.season));
  return [
    bruteForce(eligible, input),
    backtracking(eligible, input),
    dynamicProgramming(eligible, input),
    branchAndBound(eligible, input),
  ];
}

function chooseRecommendation(results: Result[]) {
  const exactResults = results.filter(result => result.exact && result.status === 'completed');
  const feasibleExact = exactResults.filter(result => result.plans.length > 0);

  const bestExact = feasibleExact.reduce<Result | null>(
    (best, current) => !best || current.profit > best.profit ? current : best,
    null
  );
  const fastestExact = feasibleExact.reduce<Result | null>(
    (best, current) => !best || current.elapsed < best.elapsed ? current : best,
    null
  );

  if (!bestExact) {
    return {
      id: null as AlgorithmId | null,
      title: 'No feasible crop allocation found',
      reason: exactResults.length
        ? 'Every completed exact search proved that no eligible crop fits these land, budget and water limits together.'
        : 'No algorithm completed an exact search for these inputs. Review the algorithm results and resource limits.',
      result: null as Result | null,
      aligned: false,
    };
  }

  if (feasibleExact.length > 1 && fastestExact) {
    const allAgree = feasibleExact.every(result => Math.abs(result.profit - bestExact.profit) < 1e-9);
    if (allAgree) {
      return {
        id: fastestExact.id,
        title: fastestExact.title,
        reason: `All completed exact methods found the same optimal profit. ${fastestExact.title} was the fastest for this run (${fastestExact.elapsed.toFixed(3)} ms). Execution time can vary between runs.`,
        result: fastestExact,
        aligned: true,
      };
    }
    return {
      id: bestExact.id,
      title: bestExact.title,
      reason: `The completed exact methods produced different profits. ${bestExact.title} found the highest verified profit.`,
      result: bestExact,
      aligned: false,
    };
  }

  return {
    id: bestExact.id,
    title: bestExact.title,
    reason: `${bestExact.title} completed an exact search and found the best verified feasible allocation for these inputs.`,
    result: bestExact,
    aligned: true,
  };
}

const ALGORITHM_INFO: { id: AlgorithmId; number: string; description: string; icon: string }[] = [
  { id: 'brute', number: '01', description: 'Checks every feasible crop allocation to find the maximum profit.', icon: '⌕' },
  { id: 'backtracking', number: '02', description: 'Explores feasible crop quantities recursively and backtracks to find the best allocation.', icon: '↶' },
  { id: 'dp', number: '03', description: 'Stores best results for repeated land, budget and water states.', icon: '▦' },
  { id: 'branchbound', number: '04', description: 'Uses optimistic profit bounds to prune branches that cannot improve the best solution.', icon: '⌁' },
];

export default function App() {
  const mouse = useRef({ x: -999, y: -999 });
  const smooth = useRef({ x: -999, y: -999 });
  const rafRef = useRef<number | null>(null);
  const [cursorPos, setCursorPos] = useState({ x: -999, y: -999 });
  const [inputs, setInputs] = useState<Inputs>({ land: 5, budget: 2, water: 25, season: 'Kharif' });
  const [inputStrings, setInputStrings] = useState<{ land: string; budget: string; water: string }>({
    land: '5',
    budget: '2',
    water: '25',
  });
  const [results, setResults] = useState<Result[] | null>(null);
  const [selected, setSelected] = useState<AlgorithmId>('backtracking');
  const [error, setError] = useState('');

useEffect(() => {
  const animate = () => {
    const target = mouse.current;

    smooth.current.x += (target.x - smooth.current.x) * 0.1;
    smooth.current.y += (target.y - smooth.current.y) * 0.1;

    setCursorPos({
      x: smooth.current.x,
      y: smooth.current.y,
    });

    const dx = target.x - smooth.current.x;
    const dy = target.y - smooth.current.y;

    if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
      rafRef.current = requestAnimationFrame(animate);
    } else {
      rafRef.current = null;
    }
  };

  const handleMouseMove = (event: MouseEvent) => {
    mouse.current = {
      x: event.clientX,
      y: event.clientY,
    };

    // Start at the cursor's position on its first movement.
    if (smooth.current.x === -999) {
      smooth.current = {
        x: event.clientX,
        y: event.clientY,
      };
    }

    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(animate);
    }
  };

  window.addEventListener('mousemove', handleMouseMove);

  return () => {
    window.removeEventListener('mousemove', handleMouseMove);

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
    }
  };
}, []);


  const updateInput = (key: keyof Inputs, value: string) => {
    if (key === 'season') {
      setInputs(prev => ({ ...prev, season: value as Season }));
    } else {
      setInputStrings(prev => ({ ...prev, [key]: value }));
    }
    setError('');
  };

  const handleBlur = (key: 'land' | 'budget' | 'water') => {
    const str = inputStrings[key].trim();
    const num = str === '' ? 0 : Number(str);
    if (Number.isFinite(num)) {
      setInputs(prev => ({ ...prev, [key]: num }));
      setInputStrings(prev => ({ ...prev, [key]: String(num) }));
    }
  };

  const validateAndSyncInputs = () => {
    let hasError = false;
    const newInputs = { ...inputs };
    const newStrings = { ...inputStrings };

    if (inputStrings.land.trim() === '' || !Number.isInteger(Number(inputStrings.land)) || Number(inputStrings.land) < 1 || Number(inputStrings.land) > 100) {
      setError('Value must be less than or equal to 100.');
      hasError = true;
    } else {
      newInputs.land = Number(inputStrings.land);
      newStrings.land = inputStrings.land;
    }

    if (inputStrings.budget.trim() === '' || Number(inputStrings.budget) <= 0 || Number(inputStrings.budget) > 500) {
      setError('Value must be less than or equal to 500 lakh.');
      hasError = true;
    } else {
      newInputs.budget = Number(inputStrings.budget);
      newStrings.budget = inputStrings.budget;
    }

    if (inputStrings.water.trim() === '' || Number(inputStrings.water) <= 0 || Number(inputStrings.water) > 1000) {
      setError('Value must be less than or equal to 1000.');
      hasError = true;
    } else {
      newInputs.water = Number(inputStrings.water);
      newStrings.water = inputStrings.water;
    }

    if (hasError) return null;

    setInputs(newInputs);
    setInputStrings(newStrings);
    return newInputs;
  };

  
const calculate = (e: React.FormEvent) => {
  e.preventDefault();

  const syncedInputs = validateAndSyncInputs();
  if (!syncedInputs) return;

  const output = runAlgorithms(syncedInputs);
  const choice = chooseRecommendation(output);

  setResults(output);

  if (choice.id) {
    setSelected(choice.id);
  }

  window.setTimeout(() =>
    document.getElementById('recommendation')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    }), 80
  );
};

const selectedResult = results?.find(r => r.id === selected);
const recommendationChoice = results ? chooseRecommendation(results) : null;


  return (
    <main className="min-h-screen bg-black text-white tracking-[-0.02em]" style={{ fontFamily: "'Inter', sans-serif" }}>
      <section id="top" className="relative w-full overflow-hidden h-screen bg-black" style={{ height: '100dvh' }}>
        <div className="absolute inset-0 bg-center bg-cover bg-no-repeat z-10 hero-zoom" style={{ backgroundImage: `url("${BG_IMAGE_1}")` }} />
        <RevealLayer image={BG_IMAGE_2} cursorX={cursorPos.x} cursorY={cursorPos.y} />
        <div className="absolute top-[14%] left-0 right-0 flex flex-col items-center text-center px-5 pointer-events-none z-50">
          <h1 className="text-white leading-[0.95]">
            <span className="block font-playfair italic font-normal text-5xl sm:text-7xl md:text-8xl hero-anim hero-reveal" style={{ letterSpacing: '-0.05em', animationDelay: '0.25s' }}>Choose wisely</span>
            <span className="block font-normal text-5xl sm:text-7xl md:text-8xl -mt-1 hero-anim hero-reveal" style={{ letterSpacing: '-0.08em', animationDelay: '0.42s' }}>grow abundantly</span>
          </h1>
        </div>
<div className="absolute bottom-10 sm:bottom-24 left-1/2 -translate-x-1/2 w-[min(300px,calc(100%-2.5rem))] flex flex-col items-center text-center gap-4 z-50 hero-anim hero-fade" style={{ animationDelay: '0.85s' }}>
            <button type="button" onClick={() => document.getElementById('farm-inputs')?.scrollIntoView({ behavior: 'smooth' })} className="bg-[#D35A25] hover:bg-[#B94718] text-white text-sm font-medium px-8 py-3.5 rounded-full transition-all hover:scale-[1.03] active:scale-95 hover:shadow-lg hover:shadow-[#D35A25]/30 cursor-pointer">
            Start Growing <ArrowDown className="inline w-4 h-4 ml-1" />
          </button>
        </div>
      </section>

      <section id="farm-inputs" className="relative px-5 py-20 sm:py-28 bg-black">
        <div className="max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
            <p className="text-[#D35A25] uppercase tracking-[0.24em] text-xs font-semibold mb-4">01 / Farm details</p>
            <h2 className="font-playfair italic text-4xl sm:text-6xl font-normal mb-4">Every acre has potential.</h2>
            <p className="text-white/60 text-sm sm:text-base leading-relaxed">Share your available resources and growing season. AGROVA will compare crop combinations against your farm's limits.</p>
          </div>

          <form onSubmit={calculate} className="rounded-[2rem] border border-white/10 bg-[#151515] p-5 sm:p-9 md:p-12 shadow-2xl">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-11 h-11 rounded-2xl bg-[#D35A25]/15 flex items-center justify-center"><Sprout className="text-[#D35A25] w-5 h-5" /></div>
              <div><h3 className="text-xl sm:text-2xl font-semibold">Tell us about your farm</h3><p className="text-white/45 text-xs sm:text-sm mt-1">All four fields are required to calculate a result.</p></div>
            </div>
            <div className="grid sm:grid-cols-2 gap-5 sm:gap-6">
              <label className="input-field">
                <span><LandPlot className="w-4 h-4 text-[#D35A25]" /> Available land</span>
                <div className="input-wrap"><input type="number" min="1" max="100" step="1" value={inputStrings.land} onChange={e => updateInput('land', e.target.value)} onBlur={() => handleBlur('land')} required /><b>acres</b></div>
                <small>Whole acres, between 1 and 100.</small>
              </label>
              <label className="input-field">
                <span><Wallet className="w-4 h-4 text-[#D35A25]" /> Total budget</span>
                <div className="input-wrap"><input type="number" min="0.01" max="500" step="0.01" value={inputStrings.budget} onChange={e => updateInput('budget', e.target.value)} onBlur={() => handleBlur('budget')} required /><b>₹ lakh</b></div>
                <small>Available spending budget in lakh rupees.</small>
              </label>
              <label className="input-field">
                <span><Droplets className="w-4 h-4 text-[#D35A25]" /> Available water</span>
                <div className="input-wrap"><input type="number" min="0.1" max="1000" step="0.1" value={inputStrings.water} onChange={e => updateInput('water', e.target.value)} onBlur={() => handleBlur('water')} required /><b>lakh litres</b></div>
                <small>Total water available for the growing period.</small>
              </label>
              <label className="input-field">
                <span><Leaf className="w-4 h-4 text-[#D35A25]" /> Growing season</span>
                <div className="input-wrap select-wrap"><select value={inputs.season} onChange={e => updateInput('season', e.target.value)}><option value="Kharif">Kharif (Monsoon)</option><option value="Rabi">Rabi (Winter)</option><option value="Zaid">Zaid (Summer)</option></select><ChevronDown className="w-4 h-4 text-white/50 pointer-events-none" /></div>
                <small>Only crops suitable for this season are considered.</small>
              </label>
            </div>
            {error && <p className="mt-6 text-sm text-red-300" role="alert">{error}</p>}
            <div className="mt-9 flex flex-col sm:flex-row items-center justify-between gap-5 border-t border-white/10 pt-7">
              <p className="text-xs text-white/40 max-w-md leading-relaxed">Demo model: crop costs, water needs and expected profits are illustrative values, not live market or agronomy data.</p>
              <button type="submit" className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#D35A25] hover:bg-[#B94718] text-white font-semibold px-8 py-4 rounded-full transition-all hover:shadow-lg hover:shadow-[#D35A25]/20">Calculate crop plan <ArrowRight className="w-4 h-4" /></button>
            </div>
          </form>
        </div>
      </section>

      {results && <section id="recommendation" className="px-5 py-20 sm:py-28 bg-black scroll-mt-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10"><p className="text-[#D35A25] uppercase tracking-[0.24em] text-xs font-semibold mb-4">02 / Final recommendation</p><h2 className="font-playfair italic text-4xl sm:text-6xl font-normal">The smartest way forward.</h2></div>
          <div className="rounded-[2rem] border border-[#D35A25]/40 bg-gradient-to-br from-[#D35A25]/10 via-[#17120f] to-[#141414] p-6 sm:p-10">
            {recommendationChoice?.result ? <>
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                <div className="max-w-2xl">
                  <div className="inline-flex items-center gap-2 text-[#D35A25] text-xs uppercase tracking-[0.18em] font-semibold mb-4"><CheckCircle2 className="w-4 h-4" /> Recommended approach</div>
                  <h3 className="font-playfair italic text-3xl sm:text-5xl mb-4">{recommendationChoice.title}</h3>
                  <p className="text-sm sm:text-base text-white/65 leading-relaxed">{recommendationChoice.reason}</p>
                  <div className="mt-6 space-y-2">
                    {recommendationChoice.result.plans.map(plan => (
                      <div key={plan.crop.name} className="flex items-center justify-between gap-4 bg-black/30 border border-white/10 rounded-xl px-4 py-3">
                        <div>
                          <p className="font-medium">{plan.crop.name}</p>
                          <p className="text-xs text-white/40 mt-1">{money(plan.crop.cost * plan.acres)} total cost · {num(plan.crop.water * plan.acres)} lakh L water</p>
                        </div>
                        <span className="text-[#D35A25] font-semibold whitespace-nowrap">{plan.acres} {plan.acres === 1 ? 'acre' : 'acres'}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="rounded-2xl bg-black/30 border border-white/10 p-5 min-w-[190px]"><p className="text-xs text-white/45 mb-2">Maximum expected profit</p><p className="text-2xl sm:text-3xl font-semibold">{money(recommendationChoice.result.profit)}</p><p className="text-xs text-white/45 mt-2">{recommendationChoice.aligned ? 'Same optimal target across exact methods' : 'Highest verified profit among exact methods'}</p></div>
              </div>
              <div className="mt-8 pt-6 border-t border-white/10 grid sm:grid-cols-3 gap-5 text-sm">
                <div><p className="text-white/40 text-xs mb-1">Why it fits</p><p className="text-white/80">Finds the optimal feasible combination under multiple resource constraints.</p></div>
                <div><p className="text-white/40 text-xs mb-1">Compared with heuristic search</p><p className="text-white/80">Exact methods evaluate the global resource trade-offs instead of relying only on a local crop ranking.</p></div>
                <div><p className="text-white/40 text-xs mb-1">Compared with exhaustive search</p><p className="text-white/80">Uses different search strategies to evaluate feasible whole-acre allocations.</p></div>
              </div>
            </> : <>
              <h3 className="font-playfair italic text-3xl sm:text-4xl mb-4">{recommendationChoice?.title}</h3>
              <p className="text-sm sm:text-base text-white/65 leading-relaxed max-w-2xl">{recommendationChoice?.reason}</p>
            </>}
          </div>
          <p className="text-center text-[11px] text-white/30 mt-8 leading-relaxed">AGROVA — CROP SELECTION OPTIMIZER<br />Illustrative academic prototype. Actual crop suitability, costs, water needs and returns vary by location, soil, variety and market conditions.</p>
        </div>
      </section>}

      <section id="algorithm-results" className="px-5 py-20 sm:py-28 bg-black">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
            <p className="text-[#D35A25] uppercase tracking-[0.24em] text-xs font-semibold mb-4">03 / Compare approaches</p>
            <h2 className="font-playfair italic text-4xl sm:text-6xl font-normal mb-4">Four ways to find the best fit.</h2>
            <p className="text-white/60 text-sm sm:text-base leading-relaxed">Each algorithm solves the same crop-selection problem using a different strategy. Select a card to inspect its result and reasoning.</p>
          </div>
          {!results ? (
            <div className="rounded-[2rem] border border-dashed border-white/20 bg-white/[0.03] py-16 px-6 text-center">
              <Sprout className="w-9 h-9 text-[#D35A25] mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Your crop plan will appear here</h3>
              <p className="text-sm text-white/50">Enter your farm details above and select Calculate crop plan to compare all four algorithms.</p>
              <button onClick={() => document.getElementById('farm-inputs')?.scrollIntoView({ behavior: 'smooth' })} className="mt-6 text-[#F08A4B] text-sm font-semibold hover:text-white">Go to farm details <ArrowRight className="inline w-4 h-4 ml-1" /></button>
            </div>
          ) : <>
            <div className="grid grid-cols-2 gap-3 sm:gap-5">
              {ALGORITHM_INFO.map(info => {
                const result = results.find(r => r.id === info.id)!;
                const active = selected === info.id;
                const isRejected = result.status === 'rejected';
                const noAllocation = !isRejected && result.plans.length === 0;
                return <button key={info.id} onClick={() => setSelected(info.id)} className={`text-left rounded-2xl sm:rounded-3xl border p-4 sm:p-6 transition-all duration-200 ${active ? 'border-[#D35A25] bg-[#D35A25]/10 shadow-lg shadow-[#D35A25]/10' : 'border-white/10 bg-[#181818] hover:border-white/30 hover:bg-[#202020]'}`}>
                  <div className="flex items-start justify-between mb-5"><span className="text-[#D35A25] font-playfair italic text-2xl sm:text-3xl">{info.number}</span><span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${active ? 'bg-[#D35A25] text-white' : 'bg-white/10 text-white/60'}`}>{active ? <CheckCircle2 className="w-4 h-4" /> : info.icon}</span></div>
                  <h3 className="font-semibold text-base sm:text-xl mb-2">{result.title}</h3>
                  <p className="text-xs sm:text-sm text-white/50 leading-relaxed min-h-[42px]">{info.description}</p>
                  <div className="mt-5 pt-4 border-t border-white/10 flex items-end justify-between gap-2">
                    <div>
                      <p className="text-[10px] sm:text-xs text-white/40 mb-1">{isRejected || noAllocation ? 'Status' : 'Expected profit'}</p>
                      {isRejected ? <p className="text-lg sm:text-2xl font-semibold text-amber-300">Search limit exceeded</p> : noAllocation ? <p className="text-base sm:text-xl font-semibold leading-snug">No feasible crop allocation found</p> : <p className="text-lg sm:text-2xl font-semibold text-white">{money(result.profit)}</p>}
                    </div>
                    <span className="text-[10px] sm:text-xs text-[#D35A25]">{active ? 'Selected' : 'View output →'}</span>
                  </div>
                </button>;
              })}
            </div>

            {selectedResult && <div className="mt-7 sm:mt-9 rounded-[2rem] border border-white/10 bg-[#181818] overflow-hidden">
              <div className="p-5 sm:p-8 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div><p className="text-[#D35A25] text-xs uppercase tracking-[0.2em] font-semibold mb-2">Selected algorithm / {ALGORITHM_INFO.find(a => a.id === selected)?.number}</p><h3 className="font-playfair italic text-3xl sm:text-4xl">{selectedResult.title}</h3></div>
                <span className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs w-fit ${
                  selectedResult.status === 'rejected' ? 'bg-amber-500/10 text-amber-300' :
                  selectedResult.plans.length === 0 ? 'bg-white/10 text-white/70' :
                  selectedResult.exact ? 'bg-emerald-500/10 text-emerald-300' : 'bg-amber-500/10 text-amber-300'
                }`}><span className="w-1.5 h-1.5 rounded-full bg-current" />{
                  selectedResult.status === 'rejected' ? 'Search limit exceeded' :
                  selectedResult.plans.length === 0 ? 'No feasible crop allocation found' :
                  selectedResult.exact ? 'Exact optimization' : 'Heuristic result'
                }</span>
              </div>
              {selectedResult.status === 'rejected' ? (
                <div className="p-5 sm:p-8">
                  <div className="space-y-3">
                    {selectedResult.explanation.map((line, i) => <p key={i} className="text-sm text-white/70 leading-relaxed">{line}</p>)}
                  </div>
                </div>
              ) : (
                <>
                  {selectedResult.plans.length > 0 && <div className="grid sm:grid-cols-3 gap-px bg-white/10">
                    <div className="bg-[#181818] p-5 sm:p-6"><p className="text-xs text-white/45 mb-2">Expected profit</p><p className="text-2xl sm:text-3xl font-semibold">{money(selectedResult.profit)}</p></div>
                    <div className="bg-[#181818] p-5 sm:p-6"><p className="text-xs text-white/45 mb-2">Budget used</p><p className="text-2xl sm:text-3xl font-semibold">{money(selectedResult.cost)}</p></div>
                    <div className="bg-[#181818] p-5 sm:p-6"><p className="text-xs text-white/45 mb-2">Water used</p><p className="text-2xl sm:text-3xl font-semibold">{num(selectedResult.water)} <span className="text-sm font-normal text-white/50">lakh L</span></p></div>
                  </div>}
                  <div className="grid lg:grid-cols-2 gap-0">
                    <div className="p-5 sm:p-8 border-b lg:border-b-0 lg:border-r border-white/10">
                      <h4 className="font-semibold text-lg mb-4">Crop allocation</h4>
                      {selectedResult.plans.length ? <div className="space-y-3">{selectedResult.plans.map(p => <div key={p.crop.name} className="flex items-center justify-between gap-4 bg-white/[0.04] rounded-xl px-4 py-3"><div><p className="font-medium">{p.crop.name}</p><p className="text-xs text-white/40 mt-1">{money(p.crop.cost)} cost / acre · {num(p.crop.water)} lakh L / acre</p></div><span className="text-[#D35A25] font-semibold whitespace-nowrap">{p.acres} {p.acres === 1 ? 'acre' : 'acres'}</span></div>)}</div> : <p className="text-sm text-white/70 bg-white/[0.04] rounded-xl p-4">No feasible crop allocation found. Increase the budget or water availability and calculate again.</p>}
                      <div className="mt-5 text-xs text-white/45 flex justify-between border-t border-white/10 pt-4"><span>Land allocated</span><b className="text-white">{num(totals(selectedResult.plans).land)} / {inputs.land} acres</b></div>
                    </div>
                    <div className="p-5 sm:p-8">
                      <h4 className="font-semibold text-lg mb-4">How it works</h4>
                      <ol className="space-y-3">{selectedResult.explanation.map((line, i) => <li key={i} className="flex gap-3 text-sm text-white/65 leading-relaxed"><span className="text-[#D35A25] font-semibold tabular-nums">{String(i + 1).padStart(2, '0')}</span><span>{line}</span></li>)}</ol>
                      <div className="grid grid-cols-2 gap-3 mt-7">
                        <div className="rounded-xl bg-white/[0.04] p-4"><p className="text-[11px] text-white/40 mb-2">Time complexity</p><p className="text-sm font-semibold">{selectedResult.complexity}</p></div>
                        <div className="rounded-xl bg-white/[0.04] p-4"><p className="text-[11px] text-white/40 mb-2">Space complexity</p><p className="text-sm font-semibold">{selectedResult.space}</p></div>
                      </div>
                      <div className="mt-3 rounded-xl bg-white/[0.04] p-4 flex items-center justify-between gap-3"><span className="text-xs text-white/45 flex items-center gap-2"><Clock3 className="w-4 h-4" /> Execution time</span><b className="text-sm">{selectedResult.elapsed.toFixed(3)} ms</b></div>
                      <p className="mt-3 text-xs text-white/40">States / combinations explored: <b className="text-white/70">{selectedResult.explored.toLocaleString('en-IN')}</b></p>
                    </div>
                  </div>
                </>
              )}
            </div>}

            <div className="mt-8 text-center">
              <button onClick={() => document.getElementById('farm-inputs')?.scrollIntoView({ behavior: 'smooth' })} className="text-sm text-white/50 hover:text-white underline underline-offset-4">Change farm inputs and recalculate</button>
            </div>
          </>}
        </div>
      </section>

    </main>
  );
}
