import { test } from "node:test";
import assert from "node:assert/strict";
import { computeMatch, toggleSelection, applyPlanetClick, byChartCounts, resourceChartCounts, chartBadgeCounts, applyUiAction, autocompleteSuggestions, noteEntries } from "../js/search.js";

test('computeMatch("orokin cell", new Set()) matches exactly ceres, deimos, saturn and resMatches includes "Orokin Cell"', () => {
  const m = computeMatch("orokin cell", new Set());
  assert.deepEqual([...m.matched].sort(), ["ceres", "deimos", "saturn"]);
  assert.ok(m.resMatches.includes("Orokin Cell"));
  assert.deepEqual(m.selected, []);
});

test('computeMatch("MARS", new Set()) matches the mars node', () => {
  const m = computeMatch("MARS", new Set());
  assert.ok(m.matched.has("mars"));
  assert.equal(m.matched.size, 1);
});

test('computeMatch("", new Set()) matches nothing', () => {
  const m = computeMatch("", new Set());
  assert.equal(m.q, "");
  assert.equal(m.matched.size, 0);
  assert.deepEqual(m.resMatches, []);
  assert.deepEqual(m.selected, []);
  assert.deepEqual(m.byChart, {});
});

test('computeMatch("", new Set(["Tellurium"])) matches uranus plus all 7 empyrean nodes (8 total, cross-chart)', () => {
  const m = computeMatch("", new Set(["Tellurium"]));
  assert.equal(m.matched.size, 8);
  assert.ok(m.matched.has("uranus"));
  assert.deepEqual([...m.byChart.origin], ["uranus"]);
  assert.equal(m.byChart.empyrean.length, 7);
  assert.deepEqual([...m.byChart.empyrean].sort(), ["earthp","neptunep","plutop","saturnp","uranusp","veilp","venusp"]);
  assert.equal(m.byChart.tau, undefined);
  assert.deepEqual(m.selected, ["Tellurium"]);
});

test('computeMatch("cell", new Set(["Tellurium"])) matches ceres, deimos, saturn, uranus and the 7 proxima nodes (union of text and selected set)', () => {
  const m = computeMatch("cell", new Set(["Tellurium"]));
  assert.deepEqual([...m.matched].sort(), ["ceres", "deimos", "earthp", "neptunep", "plutop", "saturn", "saturnp", "uranus", "uranusp", "veilp", "venusp"]);
  assert.equal(m.byChart.empyrean.length, 7);
});

test('computeMatch("cryotic", new Set()) matches exactly venus, earth, mars, europa, neptune, pluto', () => {
  const m = computeMatch("cryotic", new Set());
  assert.deepEqual([...m.matched].sort(), ["earth", "europa", "mars", "neptune", "pluto", "venus"]);
  assert.ok(m.resMatches.includes("Cryotic"));
});

test('computeMatch("", new Set(["Distilled Lashali"])) matches exactly perita with byChart.tau = ["perita"] and byChart.origin undefined', () => {
  const m = computeMatch("", new Set(["Distilled Lashali"]));
  assert.deepEqual([...m.matched], ["perita"]);
  assert.deepEqual(m.byChart.tau, ["perita"]);
  assert.equal(m.byChart.origin, undefined);
  assert.equal(m.byChart.empyrean, undefined);
});

test("matching is case-insensitive", () => {
  const lower = computeMatch("tellurium", new Set());
  const upper = computeMatch("TELLURIUM", new Set());
  assert.deepEqual([...lower.matched].sort(), [...upper.matched].sort());
  assert.deepEqual(lower.resMatches, upper.resMatches);
  assert.ok(lower.matched.has("uranus"));
});

test("toggleSelection returns id when different, null when same", () => {
  assert.equal(toggleSelection(null, "venus"), "venus");
  assert.equal(toggleSelection("venus", "venus"), null);
  assert.equal(toggleSelection("venus", "mars"), "mars");
});

test("applyPlanetClick(null, \"venus\") selects and hovers venus", () => {
  assert.deepEqual(applyPlanetClick(null, "venus"), { selected: "venus", hovered: "venus" });
});

test("applyPlanetClick(\"venus\", \"venus\") clears both selected and hovered (regression: deselect also clears hover)", () => {
  assert.deepEqual(applyPlanetClick("venus", "venus"), { selected: null, hovered: null });
});

test("applyPlanetClick(\"venus\", \"mars\") switches selection and hover to mars", () => {
  assert.deepEqual(applyPlanetClick("venus", "mars"), { selected: "mars", hovered: "mars" });
});

test("byChartCounts maps chart ids to match counts; empty and undefined give {}", () => {
  assert.deepEqual(byChartCounts({ origin: ["uranus"], empyrean: ["earthp","saturnp"] }), { origin: 1, empyrean: 2 });
  assert.deepEqual(byChartCounts({}), {});
  assert.deepEqual(byChartCounts(undefined), {});
});

test("resourceChartCounts('Tellurium') is { origin: 1, empyrean: 7 } (uranus + all 7 Proxima regions)", () => {
  assert.deepEqual(resourceChartCounts("Tellurium"), { origin: 1, empyrean: 7 });
});

test("resourceChartCounts('Distilled Lashali') is { tau: 1 }", () => {
  assert.deepEqual(resourceChartCounts("Distilled Lashali"), { tau: 1 });
});

test("resourceChartCounts('Not A Resource') is {}", () => {
  assert.deepEqual(resourceChartCounts("Not A Resource"), {});
});

test("chartBadgeCounts(byChart, null) equals the per-chart matched counts", () => {
  const m = computeMatch("Tellurium", new Set());
  assert.deepEqual(chartBadgeCounts(m.byChart, null), { origin: 1, empyrean: 7 });
});

test("chartBadgeCounts unions matched and hovered nodes per chart, deduplicated by node id", () => {
  const m = computeMatch("Tellurium", new Set());
  assert.deepEqual(chartBadgeCounts(m.byChart, "Tellurium"), { origin: 1, empyrean: 7 });
  const m2 = computeMatch("", new Set(["Tellurium"]));
  assert.deepEqual(chartBadgeCounts(m2.byChart, "Tellurium"), { origin: 1, empyrean: 7 });
  assert.deepEqual(chartBadgeCounts({ origin: ["uranus"] }, "Tellurium"), { origin: 1, empyrean: 7 });
});

test("chartBadgeCounts({}, 'Distilled Lashali') is { tau: 1 } (hover-only badge on another chart)", () => {
  assert.deepEqual(chartBadgeCounts({}, "Distilled Lashali"), { tau: 1 });
  assert.deepEqual(chartBadgeCounts(computeMatch("", new Set()).byChart, "Distilled Lashali"), { tau: 1 });
});

test("chartBadgeCounts(undefined, undefined) and unknown resource give {}", () => {
  assert.deepEqual(chartBadgeCounts(undefined, undefined), {});
  assert.deepEqual(chartBadgeCounts({}, "Not A Resource"), {});
  assert.deepEqual(chartBadgeCounts(undefined, "Not A Resource"), {});
});

function uiState(overrides) {
  return Object.assign({
    selected: "venus",
    hovered: "mars",
    hoverRes: "Tellurium",
    query: "cell",
    selectedRes: new Set(["Orokin Cell"]),
    chart: "origin",
    planScope: "empyrean",
  }, overrides);
}

test("applyUiAction planetClick delegates to applyPlanetClick and clears hoverRes", () => {
  const st = applyUiAction(uiState(), "planetClick", "mars");
  assert.deepEqual({ selected: st.selected, hovered: st.hovered }, applyPlanetClick("venus", "mars"));
  assert.equal(st.hoverRes, null);
  const off = applyUiAction(uiState(), "planetClick", "venus");
  assert.equal(off.selected, null);
  assert.equal(off.hovered, null);
  assert.equal(off.hoverRes, null);
});

test("applyUiAction goto selects id, clears hovered/hoverRes, switches chart only when payload chart differs", () => {
  const st = applyUiAction(uiState(), "goto", { id: "perita", chart: "tau" });
  assert.equal(st.selected, "perita");
  assert.equal(st.hovered, null);
  assert.equal(st.hoverRes, null);
  assert.equal(st.chart, "tau");
  const same = applyUiAction(uiState(), "goto", { id: "mars", chart: "origin" });
  assert.equal(same.chart, "origin");
  assert.equal(same.selected, "mars");
  const noChart = applyUiAction(uiState(), "goto", { id: "mars" });
  assert.equal(noChart.chart, "origin");
  assert.equal(noChart.hoverRes, null);
});

test("applyUiAction clear empties query+selectedRes, nulls hovered+hoverRes, keeps selected (regression)", () => {
  const st = applyUiAction(uiState(), "clear");
  assert.equal(st.query, "");
  assert.equal(st.selectedRes.size, 0);
  assert.equal(st.hovered, null);
  assert.equal(st.hoverRes, null);
  assert.equal(st.selected, "venus");
  assert.equal(st.chart, "origin");
});

test("applyUiAction resetView nulls selected+hovered+hoverRes, keeps query+selectedRes (regression)", () => {
  const st = applyUiAction(uiState(), "resetView");
  assert.equal(st.selected, null);
  assert.equal(st.hovered, null);
  assert.equal(st.hoverRes, null);
  assert.equal(st.query, "cell");
  assert.deepEqual([...st.selectedRes], ["Orokin Cell"]);
});

test("applyUiAction backgroundClick nulls selected+hovered+hoverRes, keeps query+selectedRes+chart (regression)", () => {
  const st = applyUiAction(uiState(), "backgroundClick");
  assert.equal(st.selected, null);
  assert.equal(st.hovered, null);
  assert.equal(st.hoverRes, null);
  assert.equal(st.query, "cell");
  assert.deepEqual([...st.selectedRes], ["Orokin Cell"]);
  assert.equal(st.chart, "origin");
});

test("applyUiAction tabSwitch sets chart and nulls selected+hovered+hoverRes, keeps query+selectedRes (regression)", () => {
  const st = applyUiAction(uiState(), "tabSwitch", "empyrean");
  assert.equal(st.chart, "empyrean");
  assert.equal(st.selected, null);
  assert.equal(st.hovered, null);
  assert.equal(st.hoverRes, null);
  assert.equal(st.query, "cell");
  assert.deepEqual([...st.selectedRes], ["Orokin Cell"]);
});

test("applyUiAction resToggle toggles the resource in selectedRes and leaves hovered/hoverRes unchanged", () => {
  const on = applyUiAction(uiState({ selectedRes: new Set() }), "resToggle", "Tellurium");
  assert.deepEqual([...on.selectedRes], ["Tellurium"]);
  assert.equal(on.hovered, "mars");
  assert.equal(on.hoverRes, "Tellurium");
  const off = applyUiAction(uiState(), "resToggle", "Orokin Cell");
  assert.equal(off.selectedRes.size, 0);
  assert.equal(off.hoverRes, "Tellurium");
});

test("applyUiAction searchInput sets query and leaves hovered/hoverRes unchanged", () => {
  const st = applyUiAction(uiState(), "searchInput", "nano");
  assert.equal(st.query, "nano");
  assert.equal(st.hovered, "mars");
  assert.equal(st.hoverRes, "Tellurium");
  assert.equal(st.selected, "venus");
});

test("applyUiAction does not mutate the input state and clones the selectedRes Set", () => {
  const s = uiState();
  const snapshot = [...s.selectedRes];
  const st = applyUiAction(s, "resToggle", "Tellurium");
  assert.deepEqual([...s.selectedRes], snapshot);
  assert.notEqual(st.selectedRes, s.selectedRes);
  assert.equal(s.hoverRes, "Tellurium");
  assert.equal(s.hovered, "mars");
  assert.equal(s.query, "cell");
  assert.equal(s.selected, "venus");
  st.selectedRes.add("Nano Spores");
  assert.deepEqual([...s.selectedRes], snapshot);
});

test("applyUiAction throws on an unknown action", () => {
  assert.throws(() => applyUiAction(uiState(), "nonsense"), /unknown ui action/);
});

test("applyUiAction planScope sets the field (\"\" = all charts)", () => {
  const st = applyUiAction(uiState(), "planScope", "tau");
  assert.equal(st.planScope, "tau");
  const all = applyUiAction(uiState(), "planScope", "");
  assert.equal(all.planScope, "");
});

test("applyUiAction defaults planScope to \"\" when absent from the input state", () => {
  const s = uiState();
  delete s.planScope;
  const st = applyUiAction(s, "searchInput", "nano");
  assert.equal(st.planScope, "");
});

test("applyUiAction every other action preserves planScope unchanged", () => {
  for (const [action, payload] of [
    ["planetClick", "mars"],
    ["goto", { id: "perita", chart: "tau" }],
    ["clear"],
    ["resetView"],
    ["backgroundClick"],
    ["tabSwitch", "empyrean"],
    ["resToggle", "Tellurium"],
    ["searchInput", "nano"],
  ]) {
    const st = applyUiAction(uiState(), action, payload);
    assert.equal(st.planScope, "empyrean", `${action} preserves planScope`);
  }
});

test("applyUiAction planScope does not mutate the input state", () => {
  const s = uiState();
  const st = applyUiAction(s, "planScope", "origin");
  assert.equal(s.planScope, "empyrean");
  assert.equal(st.planScope, "origin");
  assert.notEqual(st, s);
});

test("autocompleteSuggestions empty/whitespace query returns empty lists and empty q", () => {
  assert.deepEqual(autocompleteSuggestions(""), { q: "", resources: [], planets: [] });
  assert.deepEqual(autocompleteSuggestions("   "), { q: "", resources: [], planets: [] });
});

test("autocompleteSuggestions('TELL') matches Tellurium case-insensitively, in RES_NAMES order", () => {
  const s = autocompleteSuggestions("TELL");
  assert.equal(s.q, "tell");
  assert.ok(s.resources.includes("Tellurium"));
  assert.ok(s.resources.every(r => r.toLowerCase().includes("tell")));
});

test("autocompleteSuggestions('ura') lists Uranus (origin) and Uranus Proxima (empyrean) with chart/chartLabel", () => {
  const s = autocompleteSuggestions("ura");
  const uranus = s.planets.find(p => p.name === "Uranus");
  const uranusP = s.planets.find(p => p.name === "Uranus Proxima");
  assert.ok(uranus);
  assert.deepEqual(uranus, { id: "uranus", name: "Uranus", chart: "origin", chartLabel: "Origin System" });
  assert.ok(uranusP);
  assert.deepEqual(uranusP, { id: "uranusp", name: "Uranus Proxima", chart: "empyrean", chartLabel: "Empyrean (Railjack)" });
  assert.ok(s.planets.every(p => p.name.toLowerCase().includes("ura")));
});

test("autocompleteSuggestions('a') respects the default caps of 8 resources and 8 planets", () => {
  const s = autocompleteSuggestions("a");
  assert.ok(s.resources.length <= 8);
  assert.ok(s.planets.length <= 8);
  assert.ok(s.resources.length > 0 && s.planets.length > 0);
});

test("autocompleteSuggestions respects custom resLimit/planetLimit and planet entries carry id/name/chart/chartLabel", () => {
  const s = autocompleteSuggestions("a", 3, 2);
  assert.ok(s.resources.length <= 3);
  assert.ok(s.planets.length <= 2);
  s.planets.forEach(p => {
    assert.deepEqual(Object.keys(p).sort(), ["chart", "chartLabel", "id", "name"]);
    assert.equal(typeof p.id, "string");
    assert.equal(typeof p.chartLabel, "string");
  });
});

test("noteEntries returns [res, note] pairs for noted resources only, in input order", () => {
  const out = noteEntries(["Toroid", "Ferrite", "Cryotic", "Argon Crystal"]);
  assert.deepEqual(out, [
    ["Toroid", "Orb Vallis (Venus open world): caves & Raknoids; Fortuna bounties"],
    ["Cryotic", "Excavation missions only"],
    ["Argon Crystal", "Void only; decays outside the Void"],
  ]);
});

test("noteEntries skips unknown resources and resources without a note (e.g. Detonite Ampule)", () => {
  assert.deepEqual(noteEntries(["Detonite Ampule", "Not A Resource"]), []);
  assert.deepEqual(noteEntries(["Not A Resource", "Vome Residue"]), [["Vome Residue", "Cambion Drift (Deimos open world) only"]]);
});

test("noteEntries of empty or missing input is []", () => {
  assert.deepEqual(noteEntries([]), []);
  assert.deepEqual(noteEntries(undefined), []);
});
