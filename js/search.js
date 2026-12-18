"use strict";

import { ALL_NODES, BY_ID, RES_INDEX, RES_NAMES, RES_NOTES } from "./data.js";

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

export function autocompleteSuggestions(query, resLimit = 8, planetLimit = 8) {
  const q = (query || "").trim().toLowerCase();
  if (!q) return { q, resources: [], planets: [] };
  const resources = RES_NAMES.filter(r => r.toLowerCase().includes(q)).slice(0, resLimit);
  const planets = ALL_NODES
    .filter(n => n.name.toLowerCase().includes(q))
    .slice(0, planetLimit)
    .map(n => ({ id: n.id, name: n.name, chart: n.chart, chartLabel: n.chartLabel }));
  return { q, resources, planets };
}

export function noteEntries(resArray) {
  return (resArray || [])
    .filter(r => RES_NOTES[r])
    .map(r => [r, RES_NOTES[r]]);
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

export function applyUiAction(state, action, payload) {
  const next = {
    selected: state.selected,
    hovered: state.hovered,
    hoverRes: state.hoverRes,
    query: state.query,
    selectedRes: new Set(state.selectedRes),
    chart: state.chart,
    planScope: state.planScope !== undefined ? state.planScope : "",
  };
  switch (action) {
    case "planetClick": {
      const st = applyPlanetClick(state.selected, payload);
      next.selected = st.selected;
      next.hovered = st.hovered;
      next.hoverRes = null;
      break;
    }
    case "goto": {
      next.selected = payload.id;
      next.hovered = null;
      next.hoverRes = null;
      if (payload.chart !== undefined && payload.chart !== state.chart) next.chart = payload.chart;
      break;
    }
    case "clear": {
      next.query = "";
      next.selectedRes = new Set();
      next.hovered = null;
      next.hoverRes = null;
      break;
    }
    case "resetView": {
      next.selected = null;
      next.hovered = null;
      next.hoverRes = null;
      break;
    }
    case "backgroundClick": {
      next.selected = null;
      next.hovered = null;
      next.hoverRes = null;
      break;
    }
    case "tabSwitch": {
      next.chart = payload;
      next.selected = null;
      next.hovered = null;
      next.hoverRes = null;
      break;
    }
    case "resToggle": {
      if (next.selectedRes.has(payload)) next.selectedRes.delete(payload);
      else next.selectedRes.add(payload);
      break;
    }
    case "searchInput": {
      next.query = payload;
      break;
    }
    case "planScope": {
      next.planScope = payload;
      break;
    }
    default:
      throw new Error(`unknown ui action: ${action}`);
  }
  return next;
}
