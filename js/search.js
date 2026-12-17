"use strict";

import { NODES, RES_INDEX, RES_NAMES } from "./data.js";

export function computeMatch(query) {
  const q = query.trim().toLowerCase();
  if (!q) return { q: "", matched: new Set(), resMatches: [] };
  const matched = new Set();
  const resMatches = RES_NAMES.filter(r => r.toLowerCase().includes(q));
  resMatches.forEach(r => RES_INDEX[r].forEach(n => matched.add(n.id)));
  NODES.forEach(n => { if (n.name.toLowerCase().includes(q)) matched.add(n.id); });
  return { q, matched, resMatches };
}
