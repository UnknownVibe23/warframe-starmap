"use strict";

import { RES_INDEX, ALL_NODES, BY_ID } from "./data.js";

export const DISPLAY_CAP = 3;

const ENUM_CAP = 1000;
const EXACT_LIMIT = 20;

export function levelScore(ids, byId) {
  let s = 0;
  for (const id of ids) {
    const n = byId[id];
    if (n && n.lvl) s += (n.lvl[0] + n.lvl[1]) / 2;
  }
  return s;
}

function lvlLessCount(ids, byId) {
  let c = 0;
  for (const id of ids) {
    const n = byId[id];
    if (!n || !n.lvl) c++;
  }
  return c;
}

function compareIds(a, b) {
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1;
  }
  return a.length - b.length;
}

function variantComparator(byId) {
  return (x, y) => {
    if (x.score !== y.score) return x.score - y.score;
    const xl = lvlLessCount(x.ids, byId);
    const yl = lvlLessCount(y.ids, byId);
    if (xl !== yl) return xl - yl;
    return compareIds(x.ids, y.ids);
  };
}

export function sortVariants(variants, dir) {
  const sorted = [...variants].sort(variantComparator(BY_ID));
  return dir === "max" ? sorted.reverse() : sorted;
}

function popcount(m) {
  let c = 0;
  while (m) { c += m & 1; m >>>= 1; }
  return c;
}

export function computeCovers(selectedResArray, resIndex, nodes, byId, scopeChart = null) {
  const scopedNodes = scopeChart ? nodes.filter(n => n.chart === scopeChart) : nodes;
  const missing = [];
  const res = [];
  for (const r of new Set(selectedResArray)) {
    const entries = resIndex[r] || [];
    if (scopeChart) {
      if (!entries.some(n => n.chart === scopeChart)) { missing.push(r); continue; }
    } else if (!entries.length) {
      continue;
    }
    res.push(r);
  }
  if (!res.length) return { minSize: 0, variants: [], capped: false, approx: false, missing };

  const bitOf = {};
  res.forEach((r, i) => { bitOf[r] = 1 << i; });
  const target = (1 << res.length) - 1;

  const nodeMasks = [];
  for (const n of scopedNodes) {
    let m = 0;
    for (const r of n.res || []) if (bitOf[r] !== undefined) m |= bitOf[r];
    if (m) nodeMasks.push({ id: n.id, mask: m });
  }

  let minSize, capped = false, approx = false, variants;

  if (res.length <= EXACT_LIMIT) {
    const size = 1 << res.length;
    const dp = new Array(size).fill(Infinity);
    dp[0] = 0;
    for (const { mask } of nodeMasks) {
      for (let m = size - 1; m >= 0; m--) {
        if (dp[m] === Infinity) continue;
        const nm = m | mask;
        if (dp[m] + 1 < dp[nm]) dp[nm] = dp[m] + 1;
      }
    }
    minSize = dp[target];
    variants = [];
    const chosen = [];
    const enumerate = (mask, start) => {
      if (variants.length >= ENUM_CAP) { capped = true; return; }
      if (mask === 0) {
        const ids = chosen.map(i => nodeMasks[i].id);
        variants.push({ ids, score: levelScore(ids, byId) });
        return;
      }
      for (let j = start; j < nodeMasks.length; j++) {
        const nm = nodeMasks[j].mask;
        if ((mask & nm) !== 0 && dp[mask & ~nm] === dp[mask] - 1) {
          chosen.push(j);
          enumerate(mask & ~nm, j + 1);
          chosen.pop();
          if (capped) return;
        }
      }
    };
    enumerate(target, 0);
  } else {
    approx = true;
    let mask = target;
    const ids = [];
    while (mask !== 0) {
      let best = -1, bestGain = 0;
      for (let j = 0; j < nodeMasks.length; j++) {
        const gain = popcount(nodeMasks[j].mask & mask);
        if (gain > bestGain) { bestGain = gain; best = j; }
      }
      if (best < 0) break;
      ids.push(nodeMasks[best].id);
      mask &= ~nodeMasks[best].mask;
    }
    minSize = ids.length;
    variants = [{ ids, score: levelScore(ids, byId) }];
  }

  variants.sort(variantComparator(byId));
  return { minSize, variants, capped, approx, missing };
}

export function planCovers(selectedResArray, scopeChart = null) {
  return computeCovers(selectedResArray, RES_INDEX, ALL_NODES, BY_ID, scopeChart);
}
