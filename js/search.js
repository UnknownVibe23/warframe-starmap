"use strict";

import { ALL_NODES, BY_ID, RES_INDEX, RES_NAMES } from "./data.js";

export function computeMatch(query, selectedRes) {
  const q = query.trim().toLowerCase();
  const sel = selectedRes || new Set();
  const matched = new Set();
  const resMatches = q ? RES_NAMES.filter(r => r.toLowerCase().includes(q)) : [];
  if (q) {
    resMatches.forEach(r => RES_INDEX[r].forEach(n => matched.add(n.id)));
    ALL_NODES.forEach(n => { if (n.name.toLowerCase().includes(q)) matched.add(n.id); });
  }
  sel.forEach(r => { if (RES_INDEX[r]) RES_INDEX[r].forEach(n => matched.add(n.id)); });
  const byChart = {};
  matched.forEach(id => {
    const n = BY_ID[id];
    (byChart[n.chart] = byChart[n.chart] || []).push(id);
  });
  return { q, matched, resMatches, selected: [...sel], byChart };
}

export function byChartCounts(byChart) {
  const counts = {};
  for (const chartId of Object.keys(byChart || {})) {
    counts[chartId] = byChart[chartId].length;
  }
  return counts;
}

export function resourceChartCounts(res) {
  const counts = {};
  (RES_INDEX[res] || []).forEach(n => {
    counts[n.chart] = (counts[n.chart] || 0) + 1;
  });
  return counts;
}

export function chartBadgeCounts(byChart, hoverRes) {
  const counts = {};
  const seen = {};
  const add = (chartId, id) => {
    if (!seen[chartId]) seen[chartId] = new Set();
    if (seen[chartId].has(id)) return;
    seen[chartId].add(id);
    counts[chartId] = (counts[chartId] || 0) + 1;
  };
  for (const chartId of Object.keys(byChart || {})) {
    (byChart[chartId] || []).forEach(id => add(chartId, id));
  }
  (RES_INDEX[hoverRes] || []).forEach(n => add(n.chart, n.id));
  return counts;
}

export function toggleSelection(current, id) {
  return id === current ? null : id;
}

export function applyPlanetClick(selected, id) {
  const next = toggleSelection(selected, id);
  return { selected: next, hovered: next };
}
