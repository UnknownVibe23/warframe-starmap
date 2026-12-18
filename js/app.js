"use strict";

import { FACTION, CHARTS, BY_CHART, BY_ID, RES_INDEX, RES_NAMES, RES_NOTES, levelLabel } from "./data.js";
import { edgePath, makeStars } from "./chart.js";
import { computeMatch, applyUiAction, chartBadgeCounts, resourceChartCounts, autocompleteSuggestions, noteEntries } from "./search.js";
import { planCovers, sortVariants, DISPLAY_CAP } from "./plan.js";

const STARS = makeStars();

let chart = "origin";
let selected = null;
let hovered = null;
let query = "";
let selectedRes = new Set();
let hoverRes = null;
let planHighlight = new Set();
let planVariants = [];
let planMinSize = 0;
let planCapped = false;
let planApprox = false;
let planMissing = [];
let planSortDir = "min";
let planScope = "";
let acItems = [];
let acActive = -1;

const svg = document.getElementById("chart");
const searchInput = document.getElementById("search");
const searchWrap = document.getElementById("searchWrap");
const acEl = document.getElementById("ac");
const matchInfo = document.getElementById("matchInfo");
const activeFiltersEl = document.getElementById("activeFilters");
const card = document.getElementById("card");
const indexEl = document.getElementById("index");
const chartTabsEl = document.getElementById("chartTabs");
const planBtn = document.getElementById("planBtn");
const planSortEl = document.getElementById("planSort");
const planScopeEl = document.getElementById("planScope");
const planResults = document.getElementById("planResults");

function neighbors(id) {
  const set = new Set();
  BY_CHART[chart].edges.forEach(e => { if (e.from === id) set.add(e.to); if (e.to === id) set.add(e.from); });
  return set;
}

function dispatch(action, payload) {
  const st = applyUiAction({ selected, hovered, hoverRes, query, selectedRes, chart, planScope }, action, payload);
  selected = st.selected;
  hovered = st.hovered;
  hoverRes = st.hoverRes;
  query = st.query;
  selectedRes = st.selectedRes;
  chart = st.chart;
  planScope = st.planScope;
}

function syncTabs() {
  chartTabsEl.querySelectorAll("button[data-chart]").forEach(b => b.classList.toggle("active", b.dataset.chart === chart));
}

function hideAc() {
  acEl.hidden = true;
  acEl.innerHTML = "";
  acItems = [];
  acActive = -1;
}

function setAcActive(i) {
  acActive = i;
  acEl.querySelectorAll(".ac-item").forEach(row => {
    row.classList.toggle("active", Number(row.dataset.idx) === i);
    if (Number(row.dataset.idx) === i) row.scrollIntoView({ block: "nearest" });
  });
}

function renderAc() {
  const sug = autocompleteSuggestions(query);
  acItems = [];
  if (query.trim() !== "" && (sug.resources.length || sug.planets.length)) {
    let html = "";
    if (sug.resources.length) {
      html += `<div class="ac-head">Resources</div>`;
      sug.resources.forEach(r => {
        acItems.push({ type: "res", res: r });
        const title = RES_NOTES[r] ? ` title="${esc(RES_NOTES[r])}"` : "";
        const note = RES_NOTES[r] ? `<span class="ac-note"> — ${esc(RES_NOTES[r])}</span>` : "";
        html += `<div class="ac-item" data-idx="${acItems.length - 1}"${title}><span>${esc(r)}</span>${note}</div>`;
      });
    }
    if (sug.planets.length) {
      html += `<div class="ac-head">Planets</div>`;
      sug.planets.forEach(p => {
        acItems.push({ type: "planet", planet: p });
        const tag = p.chart === chart ? "" : `<span class="ac-tag">· ${esc(p.chartLabel)}</span>`;
        html += `<div class="ac-item" data-idx="${acItems.length - 1}"><span>${esc(p.name)}</span>${tag}</div>`;
      });
    }
    acEl.innerHTML = html;
    acEl.hidden = false;
    acEl.querySelectorAll(".ac-item").forEach(row => {
      row.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        pickAcItem(acItems[Number(row.dataset.idx)]);
      });
      row.addEventListener("mouseenter", () => setAcActive(Number(row.dataset.idx)));
    });
    setAcActive(acActive >= 0 && acActive < acItems.length ? acActive : -1);
  } else {
    hideAc();
  }
}

function pickAcItem(item) {
  if (!item) return;
  if (item.type === "res") {
    dispatch("resToggle", item.res);
    dispatch("searchInput", "");
    searchInput.value = "";
    if (planVariants.length) runPlan();
  } else {
    dispatch("goto", { id: item.planet.id, chart: item.planet.chart });
    syncTabs();
    dispatch("searchInput", "");
    searchInput.value = "";
  }
  hideAc();
  render();
  searchInput.focus();
}

function esc(s) { return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }

function clearPlan() {
  planHighlight = new Set();
  planVariants = [];
  planMinSize = 0;
  planCapped = false;
  planApprox = false;
  planMissing = [];
  planResults.innerHTML = "";
}

function runPlan() {
  const r = planCovers([...selectedRes], planScope || null);
  planVariants = r.variants;
  planMinSize = r.minSize;
  planCapped = r.capped;
  planApprox = r.approx;
  planMissing = r.missing || [];
  planHighlight = new Set();
}

function renderPlan() {
  planBtn.disabled = selectedRes.size === 0;
  const scopeChart = planScope || null;
  const scopeLabel = scopeChart ? CHARTS.find(c => c.id === scopeChart).label : null;
  if (!planVariants.length) {
    if (scopeLabel && planMissing.length && planMissing.length === new Set(selectedRes).size) {
      planResults.innerHTML = `<div class="planSummary">none of the selected resources are on ${esc(scopeLabel)}</div>`;
    } else {
      planResults.innerHTML = "";
    }
    return;
  }
  const nRes = [...selectedRes].filter(r => RES_INDEX[r] && !planMissing.includes(r)).length;
  const shown = sortVariants(planVariants, planSortDir).slice(0, DISPLAY_CAP);
  let html = `<div class="planSummary">${nRes} resources -> ${planMinSize} planets minimum${scopeLabel ? ` on ${esc(scopeLabel)}` : ""}${planApprox ? " (approximate)" : ""} — top 3 of ${planCapped ? "1000+" : planVariants.length} optimal variants</div>`;
  if (planMissing.length) html += `<div class="planSummary">not on ${esc(scopeLabel)}: ${planMissing.map(esc).join(", ")}</div>`;
  shown.forEach(v => {
    const active = planHighlight.size === v.ids.length && v.ids.every(id => planHighlight.has(id));
    html += `<div class="planRow${active ? " active" : ""}" data-variant="${v.ids.join(",")}">`
      + `<span class="planMeta">${v.ids.length} planets · lvl score ${v.score}</span>`
      + `<span class="chips">${v.ids.map(id => `<button class="chip" data-chart="${BY_ID[id].chart}" data-goto="${id}">${esc(BY_ID[id].name)}</button>`).join("")}</span>`
      + `</div>`;
  });
  planResults.innerHTML = html;
  planResults.querySelectorAll(".planRow").forEach(row => {
    row.addEventListener("click", () => {
      planHighlight = new Set(row.dataset.variant.split(","));
      render();
    });
  });
  planResults.querySelectorAll("[data-goto]").forEach(b => b.addEventListener("click", (e) => {
    e.stopPropagation();
    dispatch("goto", { id: b.dataset.goto, chart: b.dataset.chart });
    syncTabs();
    render();
  }));
}

function render() {
  const cd = BY_CHART[chart];
  const nodes = cd.nodes;
  const edges = cd.edges;
  const m = computeMatch(query, selectedRes);
  const hasFilter = m.q !== "" || selectedRes.size > 0;
  const hoverHitsHere = hoverRes != null && (RES_INDEX[hoverRes] || []).some(n => n.chart === chart);
  const filtering = hasFilter || hoverHitsHere || planHighlight.size > 0;
  const hl = new Set(m.matched);
  if (hoverRes && RES_INDEX[hoverRes]) RES_INDEX[hoverRes].forEach(n => hl.add(n.id));
  planHighlight.forEach(id => hl.add(id));
  const focus = filtering ? null : (hovered || selected);
  const nset = focus ? neighbors(focus) : new Set();

  let s = '<defs><marker id="arrJ" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#8ea6cc"/></marker></defs>';
  STARS.forEach(st => { s += `<circle cx="${st.x.toFixed(1)}" cy="${st.y.toFixed(1)}" r="${st.r.toFixed(2)}" fill="#cfe0ff" opacity="${st.o.toFixed(2)}"/>`; });

  edges.forEach(e => {
    const isVoid = e.type === "v";
    let op = isVoid ? 0.5 : 0.65, w = isVoid ? 1.4 : 1.6;
    if (filtering) { const both = hl.has(e.from) && hl.has(e.to); op = both ? 0.9 : 0.08; w = both ? 2.2 : w; }
    else if (focus) { const act = e.from === focus || e.to === focus; op = act ? 0.95 : 0.10; w = act ? 2.2 : w; }
    s += `<path d="${edgePath(e)}" fill="none" stroke="${isVoid ? "#ffd166" : "#8ea6cc"}" stroke-width="${w}" ${isVoid ? 'stroke-dasharray="7 6"' : ''} stroke-linecap="round" opacity="${op}" ${isVoid ? "" : 'marker-end="url(#arrJ)"'}/>`;
  });

  nodes.forEach(n => {
    const f = FACTION[n.fac];
    let op = 1;
    if (filtering) op = hl.has(n.id) ? 1 : 0.15;
    else if (focus) op = (n.id === focus || nset.has(n.id)) ? 1 : 0.18;
    else if (!n.res.length && n.quest) op = 0.75;
    const isFocus = focus === n.id;
    const isMatch = filtering && hl.has(n.id);
    const ring = isMatch ? `<circle cx="${n.x}" cy="${n.y}" r="${n.r + 6}" fill="none" stroke="#ffd166" stroke-width="2.4"/>` : "";
    const selRing = (filtering && selected === n.id) ? `<circle cx="${n.x}" cy="${n.y}" r="${n.r + 10}" stroke="#f1f5f9" stroke-width="2" fill="none"/>` : "";
    const body = n.quest
      ? `<rect x="${n.x-10}" y="${n.y-10}" width="20" height="20" rx="4" transform="rotate(45 ${n.x} ${n.y})" fill="#0b1524" stroke="${f.color}" stroke-width="${isFocus||isMatch?2:1.4}" stroke-dasharray="4 3"/>`
      : `<circle cx="${n.x}" cy="${n.y}" r="${n.r}" fill="#0b1524" stroke="${f.color}" stroke-width="${isFocus||isMatch?2.6:1.6}" ${n.dashed?'stroke-dasharray="4 3"':''}/>`;
    const labelCol = (isFocus || isMatch) ? "#f1f5f9" : "#cbd5e1";
    s += `<g data-id="${n.id}" opacity="${op}" style="cursor:pointer">`
      + ring
      + selRing
      + `<circle cx="${n.x}" cy="${n.y}" r="${(n.r*1.9).toFixed(1)}" fill="${f.color}" opacity="${isMatch ? 0.4 : isFocus ? 0.35 : 0.16}"/>`
      + body
      + `<circle cx="${n.x}" cy="${n.y}" r="${Math.max(3, n.r*0.35).toFixed(1)}" fill="${f.color}" opacity="0.9"/>`
      + `<text x="${n.x}" y="${n.y + n.r + 18}" text-anchor="middle" font-size="${n.r>14?13:11.5}" fill="${labelCol}" letter-spacing="1.5" style="text-transform:uppercase;font-weight:600;pointer-events:none">${esc(n.name)}</text>`
      + (n.res.length ? `<text x="${n.x}" y="${n.y + n.r + 31}" text-anchor="middle" font-size="9" fill="#7c8aa0" style="pointer-events:none">${n.res.length} resources</text>` : "")
      + (levelLabel(n) ? `<text x="${n.x}" y="${n.y + n.r + 43}" text-anchor="middle" font-size="8" fill="#7c8aa0" style="pointer-events:none">${levelLabel(n)}</text>` : "")
      + `</g>`;
  });

  svg.innerHTML = s;

  svg.querySelectorAll("g[data-id]").forEach(g => {
    g.addEventListener("click", () => {
      dispatch("planetClick", g.dataset.id);
      render();
    });
    g.addEventListener("mouseenter", () => { hovered = g.dataset.id; render(); });
    g.addEventListener("mouseleave", () => { hovered = null; render(); });
  });

  const infoParts = [];
  if (m.q) {
    m.resMatches.slice(0, 6).forEach(r => {
      const here = RES_INDEX[r].filter(n => n.chart === chart);
      if (here.length) {
        const note = RES_NOTES[r] ? ` (${esc(RES_NOTES[r])})` : "";
        infoParts.push(`<b>${esc(r)}</b>${note} → ${here.map(n => esc(n.name)).join(", ")}`);
      }
    });
    nodes.filter(n => n.name.toLowerCase().includes(m.q)).forEach(n => infoParts.push(`planet: <b>${esc(n.name)}</b>`));
  }
  if (selectedRes.size) {
    const fset = new Set();
    selectedRes.forEach(r => { if (RES_INDEX[r]) RES_INDEX[r].forEach(n => { if (n.chart === chart) fset.add(n.id); }); });
    if (fset.size) {
      const planets = [...fset].map(id => BY_ID[id].name).join(", ");
      infoParts.push(`filters: ${[...selectedRes].map(esc).join(", ")} → planets: ${esc(planets)}`);
    }
  }
  CHARTS.filter(c => c.id !== chart && m.byChart[c.id] && m.byChart[c.id].length).forEach(c => {
    const chips = m.byChart[c.id].map(id => `<button class="chip" data-chart="${c.id}" data-goto="${id}">${esc(BY_ID[id].name)}</button>`).join(" ");
    infoParts.push(`also in ${esc(c.label)}: ${chips}`);
  });
  if (hoverRes && !hasFilter) {
    const here = (RES_INDEX[hoverRes] || []).filter(n => n.chart === chart);
    if (here.length) {
      const note = RES_NOTES[hoverRes] ? ` (${esc(RES_NOTES[hoverRes])})` : "";
      infoParts.push(`hover: <b>${esc(hoverRes)}</b>${note} → ${here.map(n => esc(n.name)).join(", ")}`);
    }
    CHARTS.filter(c => c.id !== chart && resourceChartCounts(hoverRes)[c.id]).forEach(c => {
      const chips = RES_INDEX[hoverRes].filter(n => n.chart === c.id).map(n => `<button class="chip" data-chart="${c.id}" data-goto="${n.id}">${esc(n.name)}</button>`).join(" ");
      infoParts.push(`also in ${esc(c.label)}: ${chips}`);
    });
  }
  if (hasFilter || hoverRes) matchInfo.innerHTML = infoParts.length ? infoParts.join(" &nbsp;·&nbsp; ") : (hasFilter ? "no matches" : "");
  else matchInfo.textContent = "";

  const mergedByChart = {};
  for (const cid of Object.keys(m.byChart)) mergedByChart[cid] = [...m.byChart[cid]];
  planHighlight.forEach(id => {
    const n = BY_ID[id];
    if (n) (mergedByChart[n.chart] = mergedByChart[n.chart] || []).push(id);
  });
  const badgeCounts = chartBadgeCounts(mergedByChart, hoverRes);
  chartTabsEl.querySelectorAll("button[data-chart]").forEach(b => {
    b.querySelectorAll(".tbadge").forEach(s => s.remove());
    const cid = b.dataset.chart;
    const n = badgeCounts[cid] || 0;
    if (n > 0 && (hasFilter || hoverRes != null || planHighlight.size > 0)) {
      const s = document.createElement("span");
      s.className = "tbadge";
      s.textContent = n;
      b.appendChild(s);
    }
  });

  matchInfo.querySelectorAll("[data-goto]").forEach(b => b.addEventListener("click", () => {
    dispatch("goto", { id: b.dataset.goto, chart: b.dataset.chart });
    syncTabs();
    render();
  }));

  activeFiltersEl.innerHTML = [...selectedRes].map(r =>
    `<button class="fchip" data-fres="${esc(r)}">${esc(r)} ×</button>`
  ).join("");
  activeFiltersEl.querySelectorAll("[data-fres]").forEach(b => b.addEventListener("click", () => { selectedRes.delete(b.dataset.fres); if (planVariants.length) runPlan(); render(); }));

  let resultsHtml = "";
  if (m.q && m.resMatches.length) {
    resultsHtml = `<div id="results">${m.resMatches.map(r =>
      `<div><b>${esc(r)}</b>: ${RES_INDEX[r].map(n => `<button class="chip" data-chart="${n.chart}" data-goto="${n.id}">${esc(n.name)}</button>`).join(" ")}</div>`
    ).join("")}</div>`;
  }

  const sel = BY_ID[selected];
  if (sel) {
    const f = FACTION[sel.fac];
    const cardNotes = noteEntries(sel.res);
    const exitE = edges.filter(e => e.from === sel.id);
    const entryE = edges.filter(e => e.to === sel.id);
    card.innerHTML = resultsHtml + `
      <h2 style="color:${f.color}">${esc(sel.name)}</h2>
      <div class="fac">${f.label}</div>
      <dl>
        ${sel.lvl ? `<dt>Suggested level</dt><dd>${sel.lvl[0]} - ${sel.lvl[1]}</dd>` : ""}
        ${sel.open ? `<dt>Open world / hub</dt><dd>${esc(sel.open)}</dd>` : ""}
        <dt>Unlocked by</dt><dd>${esc(sel.via)}</dd>
        ${sel.note ? `<dt>Note</dt><dd>${esc(sel.note)}</dd>` : ""}
        ${exitE.length ? `<dt>${sel.id === "void" ? "Rails to" : "Unlocks"}</dt><dd class="chips">${exitE.map(e => `<button class="chip" data-goto="${e.to}">${esc(BY_ID[e.to].name)}${e.type==="v" ? " · 2-way" : ""}</button>`).join("")}</dd>` : ""}
        ${entryE.length ? `<dt>Reached from</dt><dd class="chips">${entryE.map(e => `<button class="chip" data-goto="${e.from}">${esc(BY_ID[e.from].name)}</button>`).join("")}</dd>` : ""}
        <dt>Farmable resources here</dt>
        <dd class="chips">${sel.res.length ? sel.res.map(r => `<button class="chip resChip${selectedRes.has(r) ? " active" : ""}" data-res="${esc(r)}"${RES_NOTES[r] ? ` title="${esc(RES_NOTES[r])}"` : ""}>${esc(r)}</button>`).join("") + (cardNotes.length ? `<div class="cardNotes">${cardNotes.map(([r, n]) => `<div class="cardNote"><b>${esc(r)}</b>: ${esc(n)}</div>`).join("")}</div>` : "") : "none (region resources only on planets)"}</dd>
      </dl>`;
  } else {
    card.innerHTML = resultsHtml + `<div class="hint">Click a planet on the map to see its details and farmable resources.</div>`;
  }

  card.querySelectorAll("[data-goto]").forEach(b => b.addEventListener("click", () => {
    dispatch("goto", { id: b.dataset.goto, chart: b.dataset.chart });
    syncTabs();
    render();
  }));
  card.querySelectorAll("[data-res]").forEach(b => {
    b.addEventListener("click", () => {
      dispatch("resToggle", b.dataset.res);
      if (planVariants.length) runPlan();
      render();
    });
    b.addEventListener("mouseenter", () => { hoverRes = b.dataset.res; render(); });
    b.addEventListener("mouseleave", () => { hoverRes = null; render(); });
  });

  indexEl.innerHTML = RES_NAMES.map(r => {
    const active = ((m.q && r.toLowerCase().includes(m.q)) || selectedRes.has(r)) ? " active" : "";
    const note = RES_NOTES[r];
    const title = note ? ` title="${esc(r)}: ${esc(note)}"` : "";
    const name = note
      ? `<div class="resName"><span>${esc(r)}</span><span class="resNote">${esc(note)}</span></div>`
      : `<span>${esc(r)}</span>`;
    return `<button class="res${active}" data-res="${esc(r)}"${title}>${name}<span class="cnt">${RES_INDEX[r].length} planet${RES_INDEX[r].length>1?"s":""}</span></button>`;
  }).join("");
  indexEl.querySelectorAll("[data-res]").forEach(b => {
    b.addEventListener("click", () => {
      dispatch("resToggle", b.dataset.res);
      if (planVariants.length) runPlan();
      render();
    });
    b.addEventListener("mouseenter", () => { hoverRes = b.dataset.res; render(); });
    b.addEventListener("mouseleave", () => { hoverRes = null; render(); });
  });

  document.getElementById("legend").innerHTML =
    `<div class="row"><svg width="30" height="8"><line x1="0" y1="4" x2="22" y2="4" stroke="#8ea6cc" stroke-width="2"/><path d="M22 0 L30 4 L22 8 z" fill="#8ea6cc"/></svg>Junction rail (unlock direction)</div>
     <div class="row"><svg width="30" height="8"><line x1="0" y1="4" x2="30" y2="4" stroke="#ffd166" stroke-width="2" stroke-dasharray="6 4"/></svg>Void rail (2-way)</div>
     ${Object.values(FACTION).map(f => `<div class="row"><span class="dot" style="background:${f.color}"></span>${f.label}</div>`).join("")}
     <div class="row">gold ring = contains searched resource</div>`;

  renderPlan();
}

searchInput.addEventListener("input", () => { dispatch("searchInput", searchInput.value); render(); acActive = -1; renderAc(); });
searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { hideAc(); return; }
  const sug = autocompleteSuggestions(query);
  const flat = [
    ...sug.resources.map(r => ({ type: "res", res: r })),
    ...sug.planets.map(p => ({ type: "planet", planet: p })),
  ];
  if (!flat.length) return;
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    const dir = e.key === "ArrowDown" ? 1 : -1;
    acActive = acActive < 0 ? (dir === 1 ? 0 : flat.length - 1) : (acActive + dir + flat.length) % flat.length;
    renderAc();
    setAcActive(acActive);
  } else if (e.key === "Enter") {
    e.preventDefault();
    pickAcItem(flat[acActive >= 0 ? acActive : 0]);
  }
});
searchWrap.addEventListener("focusout", (e) => { if (!searchWrap.contains(e.relatedTarget)) hideAc(); });
document.getElementById("clearBtn").addEventListener("click", () => { searchInput.value = ""; dispatch("clear"); clearPlan(); hideAc(); render(); searchInput.focus(); });
document.getElementById("resetViewBtn").addEventListener("click", () => { dispatch("resetView"); clearPlan(); render(); });
planBtn.addEventListener("click", () => {
  runPlan();
  render();
});
planScopeEl.addEventListener("change", () => {
  dispatch("planScope", planScopeEl.value);
  if (planVariants.length) runPlan();
  render();
});
planSortEl.querySelectorAll("button[data-plan-sort]").forEach(b => b.addEventListener("click", () => {
  planSortDir = b.dataset.planSort;
  planSortEl.querySelectorAll("button").forEach(x => x.classList.toggle("active", x === b));
  renderPlan();
}));
chartTabsEl.querySelectorAll("button[data-chart]").forEach(b => b.addEventListener("click", () => { dispatch("tabSwitch", b.dataset.chart); clearPlan(); syncTabs(); render(); }));
svg.addEventListener("click", (e) => { if (e.target === svg) { dispatch("backgroundClick"); clearPlan(); render(); } });

document.getElementById("chartWrap").addEventListener("mouseleave", () => { if (hovered) { hovered = null; render(); } });
document.getElementById("side").addEventListener("mouseleave", () => { if (hoverRes) { hoverRes = null; render(); } });

render();
