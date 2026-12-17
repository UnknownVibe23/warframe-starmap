import { test } from "node:test";
import assert from "node:assert/strict";
import { computeMatch, toggleSelection, applyPlanetClick } from "../js/search.js";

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
});

test('computeMatch("", new Set(["Tellurium"])) matches exactly uranus', () => {
  const m = computeMatch("", new Set(["Tellurium"]));
  assert.deepEqual([...m.matched].sort(), ["uranus"]);
  assert.deepEqual(m.selected, ["Tellurium"]);
});

test('computeMatch("cell", new Set(["Tellurium"])) matches ceres, deimos, saturn and uranus (union of text and selected set)', () => {
  const m = computeMatch("cell", new Set(["Tellurium"]));
  assert.deepEqual([...m.matched].sort(), ["ceres", "deimos", "saturn", "uranus"]);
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
