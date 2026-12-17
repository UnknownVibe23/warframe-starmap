import { test } from "node:test";
import assert from "node:assert/strict";
import { computeMatch, toggleSelection, applyPlanetClick, byChartCounts, resourceChartCounts, chartBadgeCounts } from "../js/search.js";
import { steelPathRange } from "../js/data.js";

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

test("steelPathRange adds a flat +100 to both ends of the range", () => {
  assert.deepEqual(steelPathRange([1, 25]), [101, 125]);
  assert.deepEqual(steelPathRange([70, 75]), [170, 175]);
  assert.deepEqual(steelPathRange([30, 85]), [130, 185]);
});
